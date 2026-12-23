'use client';

import React from 'react';
import NumberFlow from '@number-flow/react';

interface AnimatedNumberProps {
  value: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}

export function AnimatedNumber({ value, prefix, suffix, className }: AnimatedNumberProps) {
  return (
    <NumberFlow
      value={value}
      locales="pt-BR"
      prefix={prefix}
      suffix={suffix}
      className={className}
      willChange
    />
  );
}
