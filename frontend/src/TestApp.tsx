// src/TestApp.tsx
import React, { useState } from 'react';

export default function TestApp() {
  const [count, setCount] = useState(0); // ← 测试这行
  return <div>Test: {count}</div>;
}