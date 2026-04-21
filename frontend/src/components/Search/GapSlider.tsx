"use client"
import { Slider } from "@/components/ui/slider"

interface GapSliderProps {
  min?: number
  max?: number
  step?: number
  value: [number, number]
  onChange: (value: [number, number]) => void
}

export default function GapSlider({
  min = 18,
  max = 99,
  step = 1,
  value,
  onChange,
}: GapSliderProps) {
  return (
    <div className="flex flex-col gap-3 w-full">
      <Slider
        min={min}
        max={max}
        step={step}
        value={value}
        onValueChange={(val) => onChange(val as [number, number])}
        className="py-2"
      />

      <div className="flex justify-between text-sm text-muted-foreground">
        <span>Min: {value[0]}</span>
        <span>Max: {value[1]}</span>
      </div>
    </div>
  )
}
