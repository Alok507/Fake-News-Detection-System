import React from 'react';
import { RadialBarChart, RadialBar, PolarAngleAxis } from 'recharts';

const ConfidenceGauge = ({ prediction, confidence }) => {
  const isFake = prediction === 'FAKE';
  const color = isFake ? '#F43F5E' : '#34D399';
  const data = [{ name: 'confidence', value: confidence, fill: color }];

  return (
    <div className="relative flex flex-col items-center justify-center">
      <RadialBarChart
        width={220}
        height={220}
        cx="50%"
        cy="50%"
        innerRadius="72%"
        outerRadius="100%"
        barSize={14}
        data={data}
        startAngle={90}
        endAngle={-270}
      >
        <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
        <RadialBar background={{ fill: '#182338' }} dataKey="value" cornerRadius={20} clockWise />
      </RadialBarChart>
      <div className="absolute flex flex-col items-center">
        <span className="font-display text-4xl font-bold" style={{ color }}>
          {confidence}%
        </span>
        <span className="label-text mt-1">confidence</span>
      </div>
    </div>
  );
};

export default ConfidenceGauge;
