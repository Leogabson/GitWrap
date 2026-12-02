"use client";

import { useMotionValue, useSpring } from "framer-motion";
import { useEffect, useState } from "react";
import { formatNumber } from "@/lib/utils";

interface SpringCounterProps {
  value: number;
  className?: string;
}

export function SpringCounter({ value, className }: SpringCounterProps) {
  const motionVal = useMotionValue(0);
  const springVal = useSpring(motionVal, {
    stiffness: 65,
    damping: 18,
    mass: 0.9,
  });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    motionVal.set(value);
  }, [value, motionVal]);

  useEffect(() => {
    const unsubscribe = springVal.on("change", (latest) => {
      setDisplay(Math.round(latest));
    });
    return unsubscribe;
  }, [springVal]);

  return <span className={className}>{formatNumber(display)}</span>;
}
