"use client";

import * as React from "react";
import * as SliderPrimitive from "@radix-ui/react-slider";
import { motion } from "framer-motion";
import { cn } from "./utils";

interface SliderProps extends React.ComponentProps<typeof SliderPrimitive.Root> {
  value: number[];
  onValueChange: (value: number[]) => void;
}

function Slider({
  className,
  value,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  ...props
}: SliderProps) {
  const _values = Array.isArray(value) ? value : [value ?? min];

  return (
    <div className="relative py-8">
      <SliderPrimitive.Root
        data-slot="slider"
        value={_values}
        onValueChange={onValueChange}
        min={min}
        max={max}
        step={step}
        className={cn(
          "relative flex w-full touch-none select-none items-center",
          className,
        )}
        {...props}
      >
        <SliderPrimitive.Track
          data-slot="slider-track"
          className={cn(
            "relative h-3 w-full grow rounded-full bg-[#f0fdfa] border-2 border-[#0d9488] overflow-hidden",
          )}
        >
          <motion.div
            className="absolute inset-0 h-full bg-[#0d9488]"
            initial={{ scaleX: 0 }}
            animate={{ 
              scaleX: (_values[0] - min) / (max - min),
            }}
            transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
            style={{ originX: 0 }}
          />
        </SliderPrimitive.Track>
        {_values.map((v, index) => (
          <motion.div 
            key={index} 
            className="absolute flex items-center justify-center"
            style={{ left: `${(v - min) / (max - min) * 100}%` }}
            initial={false}
            animate={{ y: [0, -2, 0] }}
            transition={{ duration: 0.2 }}
          >
            <SliderPrimitive.Thumb
              data-slot="slider-thumb"
              className="relative flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#0d9488] bg-white text-sm font-semibold text-[#0d9488] shadow-md cursor-grab active:cursor-grabbing active:scale-95 transition-all hover:border-[#0f766e] hover:text-[#0f766e] hover:bg-[#f0fdfa] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0d9488] focus-visible:ring-offset-2"
              aria-label="Slider thumb"
            >
              <motion.span 
                className="select-none"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", bounce: 0.3 }}
              >
                {v}
              </motion.span>
            </SliderPrimitive.Thumb>
          </motion.div>
        ))}
      </SliderPrimitive.Root>
    </div>
  );
}

export { Slider };
