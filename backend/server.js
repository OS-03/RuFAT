import dotenv from 'dotenv';
dotenv.config();
import express from 'express';
import path from 'path';
import userRoutes, { authMiddleware } from './routes/userRoutes.js';
import predictionRoutes from './routes/predictionRoutes.js';
import cors from 'cors';
import bodyParser from 'body-parser';
import { MongoClient, ObjectId } from 'mongodb';
import session from 'express-session';
import passport from 'passport';
import { Strategy as LocalStrategy } from 'passport-local';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import flash from 'connect-flash';

const app = express();

// View engine setup
app.set("view engine", "ejs");
const __dirname = path.dirname(new URL(import.meta.url).pathname);
app.set("views", path.join(__dirname, "/views"));

// Static files
app.use(express.static(path.join(__dirname, "./public")));

// Logging middleware
app.use(morgan("dev"));

// Body parsing
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Cookie and flash middleware
app.use(cookieParser());
app.use(flash());

// Session setup
const sessionOptions = {
    secret: process.env.SESSION_SECRET || 'change_this_secret',
    resave: true,
    saveUninitialized: false,
    cookie: {
        maxAge: 1000 * 60 * 60 * 24 * 7,
        httpOnly: true,
    }
};
app.use(session(sessionOptions));

// Passport setup
app.use(passport.initialize());
app.use(passport.session());

// Local strategy (replace with your user lookup logic)
passport.use(new LocalStrategy({ usernameField: 'email' }, async (email, password, done) => {
    // Replace with your user lookup and password check
    const client = new MongoClient(process.env.MONGODB_URI);
    await client.connect();
    const db = client.db();
    const user = await db.collection('users').findOne({ email });
    if (!user) return done(null, false, { message: 'Incorrect email.' });
    // Replace with your password check (hashing etc.)
    if (user.password !== password) return done(null, false, { message: 'Incorrect password.' });
    return done(null, user);
}));

passport.serializeUser((user, done) => {
    done(null, user._id);
});
passport.deserializeUser(async (id, done) => {
    const client = new MongoClient(process.env.MONGODB_URI);
    await client.connect();
    const db = client.db();
    const user = await db.collection('users').findOne({ _id: new ObjectId(id) });
    done(null, user);
});

// Improved CORS config
const corsOptions = {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
    optionsSuccessStatus: 200,
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS",
    allowedHeaders: ["Content-Type", "Authorization"],
};
app.use(cors(corsOptions));
// Replace app.options("*", ...) which can cause path-to-regexp errors with a regex:
app.options(/.*/, cors(corsOptions));

// Log incoming requests and origin
app.use((req, res, next) => {
    console.log(`Incoming request from origin: ${req.headers.origin}`);
    console.log(`${req.method} ${req.url}`);
    next();
});

app.use('/api/users', userRoutes);

const MONGODB_URI = process.env.MONGODB_URI;

// Replace app.all('*', ...) (route parsing) with a middleware that sets headers and handles preflight
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', req.headers.origin || '*');
    res.header('Access-Control-Allow-Credentials', 'true');
    res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
    res.header('Access-Control-Allow-Headers', req.headers['access-control-request-headers'] || 'Content-Type,Authorization');
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    next();
});

if (!MONGODB_URI) {
    console.error('MONGODB_URI is not set in .env. Please set it and restart the server.');
    process.exit(1);
}

const client = new MongoClient(MONGODB_URI);
let db;

async function connectDb() {
    await client.connect();
    db = client.db();
    console.log('Connected to MongoDB');
}

function buildPromptFromInput(input) {
    // input is expected to be an object with structured fields. We generate a natural-language prompt.
    const {
        age, sex, height_cm, weight_kg, waist_cm, activity_level, diet_quality, smoking_status, comorbidities
    } = input;

    const lines = [];
    lines.push('Patient data:');
    if (age !== undefined) lines.push(`Age: ${age}`);
    if (sex) lines.push(`Sex: ${sex}`);
    if (height_cm !== undefined) lines.push(`Height (cm): ${height_cm}`);
    if (weight_kg !== undefined) lines.push(`Weight (kg): ${weight_kg}`);
    if (waist_cm !== undefined) lines.push(`Waist (cm): ${waist_cm}`);
    if (activity_level) lines.push(`Activity level: ${activity_level}`);
    if (diet_quality) lines.push(`Diet quality: ${diet_quality}`);
    if (smoking_status) lines.push(`Smoking status: ${smoking_status}`);
    if (comorbidities) lines.push(`Comorbidities: ${comorbidities}`);

    lines.push('\nInstruction:');
    lines.push('1) Compute BMI and return numeric value.' );
    lines.push('2) Classify into one of [underweight, normal, overweight, obese].');
    lines.push('3) Provide a short (1-2 sentence) explanation of the classification and 2 concise recommendations.');
    lines.push('Return the answer in JSON with keys: bmi, classification, explanation, recommendations (array).');

    return lines.join('\n');
}



function tryParseModelOutput(modelOutput) {
    // HF often returns an array like [{ generated_text: "..." }] or a plain string.
    let text = null;
    if (Array.isArray(modelOutput) && modelOutput.length > 0) {
        if (modelOutput[0].generated_text) text = modelOutput[0].generated_text;
        else if (typeof modelOutput[0] === 'string') text = modelOutput[0];
    } else if (typeof modelOutput === 'string') {
        text = modelOutput;
    } else if (modelOutput && modelOutput.generated_text) {
        text = modelOutput.generated_text;
    }

    if (!text) return { raw: modelOutput };

    // Try to extract JSON from the model text
    const jsonStart = text.indexOf('{');
    const jsonEnd = text.lastIndexOf('}');
    if (jsonStart !== -1 && jsonEnd !== -1 && jsonEnd > jsonStart) {
        const jsonStr = text.slice(jsonStart, jsonEnd + 1);
        try {
            const parsed = JSON.parse(jsonStr);
            return { parsed, raw: text };
        } catch (e) {
            // not valid JSON
            return { text };
        }
    }
    return { text };
}

// --- new helpers to normalize recommendations and provide deterministic fallbacks ---
function normalizeRecommendations(parsedObj, rawText) {
    // parsedObj may be undefined or may contain recommendations/recommendation as array or string
    if (!parsedObj && !rawText) return [];

    // 1) Try structured fields
    const candidate = parsedObj || {};
    let recs = [];
    if (candidate.recommendations && Array.isArray(candidate.recommendations)) {
        recs = candidate.recommendations.map(r => String(r).trim()).filter(Boolean);
    } else if (candidate.recommendation && Array.isArray(candidate.recommendation)) {
        recs = candidate.recommendation.map(r => String(r).trim()).filter(Boolean);
    } else if (candidate.recommendations && typeof candidate.recommendations === 'string') {
        // try parse JSON string or split
        try {
            const parsed = JSON.parse(candidate.recommendations);
            if (Array.isArray(parsed)) recs = parsed.map(r => String(r).trim()).filter(Boolean);
        } catch (e) {
            recs = candidate.recommendations.split(/[\n;]+/).map(s => s.trim()).filter(Boolean);
        }
    } else if (candidate.recommendation && typeof candidate.recommendation === 'string') {
        // single string -> split heuristically
        const s = candidate.recommendation.trim();
        if (s.includes('\n') || s.includes(';')) recs = s.split(/[\n;]+/).map(x => x.trim()).filter(Boolean);
        else if (s.includes(',') && s.length < 300) recs = s.split(/\s*,\s*/).map(x => x.trim()).filter(Boolean);
        else if (s) recs = [s];
    }

    // 2) If nothing yet, try to extract from rawText via regex heuristics
    if ((!recs || recs.length === 0) && rawText && typeof rawText === 'string') {
        const mArr = rawText.match(/\[([^\]]+)\]/);
        if (mArr) {
            // split items inside brackets
            const inside = mArr[1];
            recs = inside.split(/"\s*,\s*"|'?\s*,\s*'?/).map(it => it.replace(/(^['"]|['"]$)/g, '').trim()).filter(Boolean);
        } else {
            // try find "recommendation(s):" followed by text
            const m = rawText.match(/recommendations?\s*[:=-]\s*([\s\S]{10,400})/i);
            if (m) {
                const after = m[1].trim();
                // cut at end of sentence or newline
                const parts = after.split(/[\n;]+/).map(s => s.trim()).filter(Boolean);
                if (parts.length > 0) recs = parts;
            }
        }
    }

    // normalize to unique, non-empty strings
    recs = (recs || []).map(r => String(r).replace(/\s+/g, ' ').trim()).filter(Boolean);

    return recs;
}

function deterministicFallbackRecommendations(classification) {
    const cls = (classification || '').toString().toLowerCase();
    if (cls === 'underweight') {
        return [
            "Increase daily caloric intake with nutrient-dense foods (e.g., nuts, dairy, lean proteins).",
            "Seek dietary counselling to create a safe weight gain plan."
        ];
    }
    if (cls === 'normal') {
        return [
            "Maintain current healthy diet and physical activity to preserve weight.",
            "Monitor weight every few months and maintain regular exercise (150 min/week)."
        ];
    }
    if (cls === 'overweight') {
        return [
            "Increase moderate-intensity physical activity to at least 150–300 minutes per week.",
            "Reduce portion sizes and limit sugary drinks; aim for a small daily calorie deficit."
        ];
    }
    if (cls === 'obese') {
        return [
            "Consult a healthcare provider for a structured weight-loss plan and consider multidisciplinary support.",
            "Begin a supervised lifestyle program combining diet, exercise, and behaviour change."
        ];
    }
    return [
        "Adopt regular physical activity and monitor dietary intake to support healthy weight.",
        "Consult a clinician or dietitian for personalized guidance."
    ];
}
// --- end new helpers ---

app.get('/health', (req, res) => res.json({ ok: true }));

// Handle prediction POST (extracted so we can mount both /predict and /api/predict)
async function handlePredict(req, res) {
    try {
        const input = req.body;
        if (!input) return res.status(400).json({ error: 'No input provided' });

        // compute BMI if height and weight present
        let bmi = null;
        if (input.height_cm && input.weight_kg) {
            const h_m = Number(input.height_cm) / 100.0;
            bmi = Number(input.weight_kg) / (h_m * h_m);
            bmi = Math.round(bmi * 10) / 10; // one decimal
        }

        const doc = {
            input,
            bmi,
            status: 'pending',
            created_at: new Date(),
        };

        const inputsColl = db.collection('inputs');
        const result = await inputsColl.insertOne(doc);
        const id = result.insertedId;

        // Build prompt and call model
        const prompt = buildPromptFromInput(input);
        let modelResp;
        try {
            modelResp = await callModel(prompt);
        } catch (err) {
            // If model configuration is missing, return a 502 with guidance
            if (err && err.code === 'NO_MODEL_CONFIG') {
                console.error('Model configuration missing:', err.message);
                return res.status(502).json({ error: 'Model inference not configured on the server. Please set LOCAL_INFER_URL or HF_API_KEY and MODEL_NAME in server .env.' });
            }
            throw err;
        }
        const parsedWrapper = tryParseModelOutput(modelResp);

        // Normalize parsed object and recommendations so frontend always gets visible recommendations
        let parsedObj = parsedWrapper.parsed || parsedWrapper.text || parsedWrapper.raw || null;
        // If parsedObj is a JSON string, try to parse
        if (typeof parsedObj === 'string') {
            try {
                parsedObj = JSON.parse(parsedObj);
            } catch (e) {
                // leave as string
            }
        }

        // Extract fields
        let classification = null;
        let explanation = null;
        let recommendations = [];

        if (parsedObj && typeof parsedObj === 'object') {
            classification = parsedObj.classification || parsedObj.bmi && parsedObj.classification || parsedObj.result && parsedObj.result.classification || parsedObj.label || null;
            explanation = parsedObj.explanation || parsedObj.note || parsedObj.reason || null;
            recommendations = normalizeRecommendations(parsedObj, parsedWrapper.text || parsedWrapper.raw);
        } else {
            // If parsedObj is just text, try heuristics
            const txt = String(parsedWrapper.text || parsedWrapper.raw || '');
            const mClass = txt.match(/"(classification|class|label)"\s*[:=-]?\s*["']?([a-zA-Z\- ]{2,30})["']?/i);
            if (mClass) classification = mClass[2].toLowerCase();
            const mExpl = txt.match(/"(explanation|reason|note)"\s*[:=-]?\s*["']([^"']{5,300})["']/i);
            if (mExpl) explanation = mExpl[2].trim();
            recommendations = normalizeRecommendations(null, txt);
        }

        // If still no recommendations, use deterministic fallback based on classification
        if (!recommendations || recommendations.length === 0) {
            recommendations = deterministicFallbackRecommendations(classification || '');
        }

        // Prepare both structured (array) and a safe string form for frontend compatibility
        const recommendations_list = Array.isArray(recommendations) ? recommendations : (recommendations ? [String(recommendations)] : []);
        const recommendationString = recommendations_list.map(r => String(r).trim()).filter(Boolean).join('; ');

        const normalizedResult = {
            bmi,
            classification: classification || 'unknown',
            explanation: explanation || 'N/A',
            // structured list of recommendations
            recommendations: recommendations_list,
            // legacy/simpler string form used by some frontend code
            recommendation: recommendationString
        };

        const predictionsColl = db.collection('predictions');
        const final = {
            input_id: id,
            model_response: modelResp,
            parsed: parsedWrapper,
            normalized: normalizedResult,
            updated_at: new Date(),
        };

        const insertRes = await predictionsColl.insertOne(final);
        // update inputs doc status
        await inputsColl.updateOne({ _id: id }, { $set: { status: 'done', prediction_id: insertRes.insertedId } });

        // Return normalized result so frontend can show recommendations reliably.
        // Also include top-level classification/explanation/recommendation for clients
        // that expect those fields directly on the response body.
        return res.json({
            id,
            result: final,
            normalized: normalizedResult,
            classification: normalizedResult.classification,
            explanation: normalizedResult.explanation,
            recommendation: normalizedResult.recommendation
        });
    } catch (err) {
        console.error('Predict error', err);
        return res.status(500).json({ error: err.message || String(err) });
    }
}

// Handle get prediction (by id) — reused for both /predictions/:id and /api/predictions/:id
async function handleGetPrediction(req, res) {
    try {
        const id = req.params.id;
        if (!ObjectId.isValid(id)) return res.status(400).json({ error: 'invalid id' });
        const predictionsColl = db.collection('predictions');
        const pred = await predictionsColl.findOne({ _id: new ObjectId(id) });
        if (!pred) return res.status(404).json({ error: 'not found' });
        res.json(pred);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
}

// Mount handlers at original routes
// Mount prediction router which forwards to FastAPI and saves results
// The routes in `routes/predictionRoutes.js` define POST /predict and GET /predict
// Mounting under '/api' makes the frontend call to '/api/predict' work.
app.use('/api', predictionRoutes);


const PORT = process.env.PORT || 3001;
connectDb().then(() => {
    app.listen(PORT, () => console.log('Server listening on port', PORT));
}).catch(err => {
    console.error('Failed to start server', err);
    process.exit(1);
});
