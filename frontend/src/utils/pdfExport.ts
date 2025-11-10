// PDF Export utility for health reports
import { PredictionResult } from './mockApi';

export async function exportToPDF(prediction: PredictionResult, userName?: string): Promise<void> {
  // Create a printable HTML template
  const printWindow = window.open('', '_blank');
  
  if (!printWindow) {
    alert('Please allow popups to download the PDF report');
    return;
  }
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Health Assessment Report - ${new Date(prediction.timestamp).toLocaleDateString()}</title>
      <style>
        @page {
          margin: 2cm;
        }
        
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          line-height: 1.6;
          color: #1a202c;
          max-width: 800px;
          margin: 0 auto;
          padding: 20px;
        }
        
        .header {
          text-align: center;
          margin-bottom: 40px;
          padding-bottom: 20px;
          border-bottom: 3px solid #0d9488;
        }
        
        .logo {
          font-size: 28px;
          font-weight: bold;
          background: linear-gradient(to right, #0d9488, #06b6d4);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          margin-bottom: 10px;
        }
        
        .subtitle {
          color: #64748b;
          font-size: 14px;
        }
        
        .report-info {
          background: #f0fdfa;
          padding: 20px;
          border-radius: 10px;
          margin-bottom: 30px;
        }
        
        .info-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 10px;
        }
        
        .info-label {
          font-weight: 600;
          color: #0f766e;
        }
        
        .results-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 20px;
          margin-bottom: 30px;
        }
        
        .result-card {
          background: white;
          border: 2px solid #e5e7eb;
          border-radius: 10px;
          padding: 20px;
          text-align: center;
        }
        
        .result-card.highlight {
          border-color: #0d9488;
          background: #f0fdfa;
        }
        
        .result-label {
          font-size: 12px;
          color: #64748b;
          text-transform: uppercase;
          margin-bottom: 8px;
        }
        
        .result-value {
          font-size: 32px;
          font-weight: bold;
          color: #0d9488;
          margin-bottom: 5px;
        }
        
        .result-unit {
          font-size: 14px;
          color: #64748b;
        }
        
        .risk-low { color: #10b981; border-color: #10b981; }
        .risk-moderate { color: #f59e0b; border-color: #f59e0b; }
        .risk-high { color: #f97316; border-color: #f97316; }
        .risk-very-high { color: #ef4444; border-color: #ef4444; }
        
        .section {
          margin-bottom: 30px;
        }
        
        .section-title {
          font-size: 20px;
          font-weight: bold;
          color: #0f766e;
          margin-bottom: 15px;
          padding-bottom: 10px;
          border-bottom: 2px solid #e5e7eb;
        }
        
        .recommendations {
          list-style: none;
          padding: 0;
        }
        
        .recommendations li {
          background: #f0fdfa;
          padding: 15px;
          margin-bottom: 10px;
          border-left: 4px solid #0d9488;
          border-radius: 5px;
        }
        
        .recommendations li:before {
          content: "✓";
          color: #0d9488;
          font-weight: bold;
          margin-right: 10px;
        }
        
        .disclaimer {
          background: #fef3c7;
          border: 2px solid #f59e0b;
          border-radius: 10px;
          padding: 20px;
          margin-top: 40px;
        }
        
        .disclaimer-title {
          font-weight: bold;
          color: #d97706;
          margin-bottom: 10px;
        }
        
        .disclaimer-text {
          font-size: 12px;
          color: #78350f;
          line-height: 1.5;
        }
        
        .footer {
          text-align: center;
          margin-top: 40px;
          padding-top: 20px;
          border-top: 2px solid #e5e7eb;
          color: #64748b;
          font-size: 12px;
        }
        
        @media print {
          body {
            padding: 0;
          }
          
          .no-print {
            display: none;
          }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="logo">🏥 Obesity Predictor</div>
        <div class="subtitle">AI-Powered Health Assessment Report</div>
      </div>
      
      <div class="report-info">
        <div class="info-row">
          <span class="info-label">Report Date:</span>
          <span>${new Date(prediction.timestamp).toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })}</span>
        </div>
        ${userName ? `
        <div class="info-row">
          <span class="info-label">Patient Name:</span>
          <span>${userName}</span>
        </div>
        ` : ''}
        <div class="info-row">
          <span class="info-label">Report ID:</span>
          <span>${prediction.id}</span>
        </div>
      </div>
      
      <div class="results-grid">
        <div class="result-card highlight">
          <div class="result-label">Body Mass Index</div>
          <div class="result-value">${prediction.bmi}</div>
          <div class="result-unit">kg/m²</div>
        </div>
        
        <div class="result-card">
          <div class="result-label">Category</div>
          <div class="result-value" style="font-size: 20px;">${prediction.category}</div>
        </div>
        
        <div class="result-card risk-${prediction.riskLevel.toLowerCase().replace(' ', '-')}">
          <div class="result-label">Risk Level</div>
          <div class="result-value" style="font-size: 20px;">${prediction.riskLevel}</div>
        </div>
        
        <div class="result-card">
          <div class="result-label">Confidence Score</div>
          <div class="result-value">${(prediction.confidence * 100).toFixed(0)}%</div>
        </div>
      </div>
      
      <div class="section">
        <div class="section-title">📋 Personalized Recommendations</div>
        <ul class="recommendations">
          ${prediction.recommendations.map(rec => `<li>${rec}</li>`).join('')}
        </ul>
      </div>
      
      <div class="section">
        <div class="section-title">📊 BMI Classification Reference</div>
        <table style="width: 100%; border-collapse: collapse;">
          <tr style="background: #f8fafc;">
            <th style="padding: 10px; text-align: left; border: 1px solid #e5e7eb;">Category</th>
            <th style="padding: 10px; text-align: left; border: 1px solid #e5e7eb;">BMI Range</th>
          </tr>
          <tr>
            <td style="padding: 10px; border: 1px solid #e5e7eb;">Underweight</td>
            <td style="padding: 10px; border: 1px solid #e5e7eb;">< 18.5</td>
          </tr>
          <tr style="background: #f8fafc;">
            <td style="padding: 10px; border: 1px solid #e5e7eb;">Normal Weight</td>
            <td style="padding: 10px; border: 1px solid #e5e7eb;">18.5 - 24.9</td>
          </tr>
          <tr>
            <td style="padding: 10px; border: 1px solid #e5e7eb;">Overweight</td>
            <td style="padding: 10px; border: 1px solid #e5e7eb;">25.0 - 29.9</td>
          </tr>
          <tr style="background: #f8fafc;">
            <td style="padding: 10px; border: 1px solid #e5e7eb;">Obesity Class I</td>
            <td style="padding: 10px; border: 1px solid #e5e7eb;">30.0 - 34.9</td>
          </tr>
          <tr>
            <td style="padding: 10px; border: 1px solid #e5e7eb;">Obesity Class II</td>
            <td style="padding: 10px; border: 1px solid #e5e7eb;">35.0 - 39.9</td>
          </tr>
          <tr style="background: #f8fafc;">
            <td style="padding: 10px; border: 1px solid #e5e7eb;">Obesity Class III</td>
            <td style="padding: 10px; border: 1px solid #e5e7eb;">≥ 40.0</td>
          </tr>
        </table>
      </div>
      
      <div class="disclaimer">
        <div class="disclaimer-title">⚠️ Medical Disclaimer</div>
        <div class="disclaimer-text">
          <p><strong>This report is for informational and educational purposes only.</strong></p>
          <p>This assessment is generated by an AI-powered tool and should not be used as a substitute for professional medical advice, diagnosis, or treatment. Always seek the advice of your physician or other qualified health provider with any questions you may have regarding a medical condition.</p>
          <p>The accuracy of this assessment depends on the information provided and should be used as guidance only. Individual health circumstances may vary, and professional medical evaluation is recommended for comprehensive health assessment.</p>
        </div>
      </div>
      
      <div class="footer">
        <p>Generated by Obesity Predictor - AI-Powered Health Assessment</p>
        <p>© ${new Date().getFullYear()} Obesity Predictor. All rights reserved.</p>
        <p style="margin-top: 10px;">This document contains confidential health information. Please handle with appropriate care.</p>
      </div>
      
      <div class="no-print" style="margin-top: 30px; text-align: center;">
        <button onclick="window.print()" style="
          background: linear-gradient(to right, #0d9488, #06b6d4);
          color: white;
          border: none;
          padding: 15px 30px;
          border-radius: 8px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          margin-right: 10px;
        ">Print / Save as PDF</button>
        <button onclick="window.close()" style="
          background: white;
          color: #0d9488;
          border: 2px solid #0d9488;
          padding: 15px 30px;
          border-radius: 8px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
        ">Close</button>
      </div>
    </body>
    </html>
  `;
  
  printWindow.document.write(html);
  printWindow.document.close();
}

// Export comparison report
export async function exportComparisonPDF(predictions: PredictionResult[], userName?: string): Promise<void> {
  const printWindow = window.open('', '_blank');
  
  if (!printWindow) {
    alert('Please allow popups to download the PDF report');
    return;
  }
  
  const sortedPredictions = [...predictions].sort((a, b) => 
    new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );
  
  const firstPrediction = sortedPredictions[0];
  const lastPrediction = sortedPredictions[sortedPredictions.length - 1];
  const bmiChange = lastPrediction.bmi - firstPrediction.bmi;
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Progress Report - ${userName || 'Health Journey'}</title>
      <style>
        @page { margin: 2cm; }
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          line-height: 1.6;
          color: #1a202c;
          max-width: 900px;
          margin: 0 auto;
          padding: 20px;
        }
        .header {
          text-align: center;
          margin-bottom: 40px;
          padding-bottom: 20px;
          border-bottom: 3px solid #0d9488;
        }
        .logo {
          font-size: 28px;
          font-weight: bold;
          background: linear-gradient(to right, #0d9488, #06b6d4);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          margin-bottom: 10px;
        }
        .progress-summary {
          background: linear-gradient(135deg, #0d9488 0%, #06b6d4 100%);
          color: white;
          padding: 30px;
          border-radius: 15px;
          margin-bottom: 30px;
        }
        .summary-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
          margin-top: 20px;
        }
        .summary-card {
          background: rgba(255, 255, 255, 0.2);
          padding: 15px;
          border-radius: 10px;
          text-align: center;
        }
        .summary-label {
          font-size: 12px;
          opacity: 0.9;
          margin-bottom: 5px;
        }
        .summary-value {
          font-size: 24px;
          font-weight: bold;
        }
        .timeline {
          margin-top: 30px;
        }
        .timeline-item {
          border-left: 3px solid #0d9488;
          padding-left: 20px;
          margin-bottom: 30px;
          position: relative;
        }
        .timeline-item:before {
          content: "";
          position: absolute;
          left: -8px;
          top: 5px;
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background: #0d9488;
        }
        .timeline-date {
          color: #64748b;
          font-size: 14px;
          margin-bottom: 10px;
        }
        .timeline-content {
          background: #f8fafc;
          padding: 15px;
          border-radius: 8px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 10px;
        }
        th, td {
          padding: 10px;
          text-align: left;
          border: 1px solid #e5e7eb;
        }
        th {
          background: #f8fafc;
          font-weight: 600;
        }
        @media print {
          .no-print { display: none; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="logo">📈 Health Progress Report</div>
        <div style="color: #64748b; font-size: 14px;">Obesity Predictor - Journey Analysis</div>
      </div>
      
      <div class="progress-summary">
        <h2 style="margin: 0 0 10px 0;">Your Health Journey</h2>
        <p style="opacity: 0.9; margin: 0;">${userName ? `${userName}'s` : 'Your'} progress from ${new Date(firstPrediction.timestamp).toLocaleDateString()} to ${new Date(lastPrediction.timestamp).toLocaleDateString()}</p>
        
        <div class="summary-grid">
          <div class="summary-card">
            <div class="summary-label">Total Assessments</div>
            <div class="summary-value">${predictions.length}</div>
          </div>
          <div class="summary-card">
            <div class="summary-label">BMI Change</div>
            <div class="summary-value">${bmiChange > 0 ? '+' : ''}${bmiChange.toFixed(1)}</div>
          </div>
          <div class="summary-card">
            <div class="summary-label">Current BMI</div>
            <div class="summary-value">${lastPrediction.bmi}</div>
          </div>
        </div>
      </div>
      
      <div style="margin-bottom: 30px;">
        <h3 style="color: #0f766e;">📊 Assessment History</h3>
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>BMI</th>
              <th>Category</th>
              <th>Risk Level</th>
            </tr>
          </thead>
          <tbody>
            ${sortedPredictions.map(pred => `
              <tr>
                <td>${new Date(pred.timestamp).toLocaleDateString()}</td>
                <td>${pred.bmi}</td>
                <td>${pred.category}</td>
                <td>${pred.riskLevel}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
      
      <div class="timeline">
        <h3 style="color: #0f766e;">📅 Detailed Timeline</h3>
        ${sortedPredictions.map((pred, index) => `
          <div class="timeline-item">
            <div class="timeline-date">Assessment #${index + 1} - ${new Date(pred.timestamp).toLocaleDateString('en-US', { 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}</div>
            <div class="timeline-content">
              <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; margin-bottom: 15px;">
                <div>
                  <div style="font-size: 12px; color: #64748b;">BMI</div>
                  <div style="font-size: 20px; font-weight: bold; color: #0d9488;">${pred.bmi}</div>
                </div>
                <div>
                  <div style="font-size: 12px; color: #64748b;">Category</div>
                  <div style="font-size: 14px; font-weight: 600;">${pred.category}</div>
                </div>
                <div>
                  <div style="font-size: 12px; color: #64748b;">Risk</div>
                  <div style="font-size: 14px; font-weight: 600;">${pred.riskLevel}</div>
                </div>
              </div>
              <div style="font-size: 13px;">
                <strong>Key Recommendations:</strong>
                <ul style="margin: 5px 0; padding-left: 20px;">
                  ${pred.recommendations.slice(0, 3).map(rec => `<li>${rec}</li>`).join('')}
                </ul>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
      
      <div style="background: #fef3c7; border: 2px solid #f59e0b; border-radius: 10px; padding: 20px; margin-top: 40px;">
        <div style="font-weight: bold; color: #d97706; margin-bottom: 10px;">⚠️ Medical Disclaimer</div>
        <div style="font-size: 12px; color: #78350f; line-height: 1.5;">
          This progress report is for informational purposes only and should not replace professional medical advice. Consult with a healthcare provider for personalized health guidance.
        </div>
      </div>
      
      <div style="text-align: center; margin-top: 40px; padding-top: 20px; border-top: 2px solid #e5e7eb; color: #64748b; font-size: 12px;">
        <p>Generated by Obesity Predictor - AI-Powered Health Assessment</p>
        <p>© ${new Date().getFullYear()} Obesity Predictor. All rights reserved.</p>
      </div>
      
      <div class="no-print" style="margin-top: 30px; text-align: center;">
        <button onclick="window.print()" style="
          background: linear-gradient(to right, #0d9488, #06b6d4);
          color: white;
          border: none;
          padding: 15px 30px;
          border-radius: 8px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          margin-right: 10px;
        ">Print / Save as PDF</button>
        <button onclick="window.close()" style="
          background: white;
          color: #0d9488;
          border: 2px solid #0d9488;
          padding: 15px 30px;
          border-radius: 8px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
        ">Close</button>
      </div>
    </body>
    </html>
  `;
  
  printWindow.document.write(html);
  printWindow.document.close();
}
