import { useState } from 'react';

interface IndiaMapProps {
  onStateClick: (stateName: string) => void;
  selectedState: string | null;
}

export function IndiaMap({ onStateClick, selectedState }: IndiaMapProps) {
  const [hoveredState, setHoveredState] = useState<string | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });

  const stateInfo: Record<string, { literacy: number; schools: number; students: string }> = {
    'Uttar Pradesh': { literacy: 67.7, schools: 195000, students: '32.5M' },
    'Bihar': { literacy: 61.8, schools: 125000, students: '28M' },
    'Maharashtra': { literacy: 82.3, schools: 108000, students: '24M' },
    'West Bengal': { literacy: 76.3, schools: 95000, students: '18.5M' },
    'Madhya Pradesh': { literacy: 69.3, schools: 115000, students: '17.2M' },
    'Tamil Nadu': { literacy: 80.1, schools: 78000, students: '14.8M' },
    'Rajasthan': { literacy: 66.1, schools: 89000, students: '14.5M' },
    'Karnataka': { literacy: 75.4, schools: 72000, students: '13.2M' },
    'Gujarat': { literacy: 78.0, schools: 68000, students: '12.8M' },
    'Andhra Pradesh': { literacy: 67.0, schools: 65000, students: '11.5M' },
  };

  const getColorByLiteracy = (literacy: number) => {
    if (literacy >= 80) return '#1e3a8a'; // blue-900
    if (literacy >= 70) return '#1d4ed8'; // blue-700
    if (literacy >= 60) return '#3b82f6'; // blue-500
    return '#93c5fd'; // blue-300
  };

  const handleMouseMove = (e: React.MouseEvent, stateName: string) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setTooltipPosition({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
    setHoveredState(stateName);
  };

  return (
    <div className="relative w-full max-w-4xl mx-auto">
      <svg viewBox="0 0 800 900" className="w-full h-auto">
        {/* Simplified India Map */}
        
        {/* Jammu & Kashmir + Ladakh */}
        <path
          d="M 200 50 L 250 40 L 280 60 L 270 90 L 240 100 L 220 80 Z"
          fill="#93c5fd"
          stroke="#fff"
          strokeWidth="2"
          className="cursor-pointer hover:opacity-80 transition-opacity"
          onMouseMove={(e) => handleMouseMove(e, 'Jammu & Kashmir')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateClick('Jammu & Kashmir')}
        />

        {/* Himachal Pradesh */}
        <path
          d="M 230 100 L 260 95 L 280 110 L 270 130 L 240 125 Z"
          fill="#93c5fd"
          stroke="#fff"
          strokeWidth="2"
          className="cursor-pointer hover:opacity-80 transition-opacity"
          onMouseMove={(e) => handleMouseMove(e, 'Himachal Pradesh')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateClick('Himachal Pradesh')}
        />

        {/* Punjab */}
        <path
          d="M 210 125 L 240 120 L 250 140 L 230 150 Z"
          fill="#93c5fd"
          stroke="#fff"
          strokeWidth="2"
          className="cursor-pointer hover:opacity-80 transition-opacity"
          onMouseMove={(e) => handleMouseMove(e, 'Punjab')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateClick('Punjab')}
        />

        {/* Haryana */}
        <path
          d="M 230 150 L 260 145 L 270 165 L 250 175 Z"
          fill="#93c5fd"
          stroke="#fff"
          strokeWidth="2"
          className="cursor-pointer hover:opacity-80 transition-opacity"
          onMouseMove={(e) => handleMouseMove(e, 'Haryana')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateClick('Haryana')}
        />

        {/* Uttarakhand */}
        <path
          d="M 270 130 L 300 125 L 310 145 L 285 155 Z"
          fill="#93c5fd"
          stroke="#fff"
          strokeWidth="2"
          className="cursor-pointer hover:opacity-80 transition-opacity"
          onMouseMove={(e) => handleMouseMove(e, 'Uttarakhand')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateClick('Uttarakhand')}
        />

        {/* Uttar Pradesh */}
        <path
          d="M 285 155 L 350 150 L 380 180 L 370 230 L 310 235 L 280 200 Z"
          fill={getColorByLiteracy(67.7)}
          stroke="#fff"
          strokeWidth="2"
          className="cursor-pointer hover:opacity-80 transition-opacity"
          onMouseMove={(e) => handleMouseMove(e, 'Uttar Pradesh')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateClick('Uttar Pradesh')}
        />

        {/* Rajasthan */}
        <path
          d="M 150 180 L 230 175 L 280 200 L 270 280 L 200 290 L 160 250 Z"
          fill={getColorByLiteracy(66.1)}
          stroke="#fff"
          strokeWidth="2"
          className="cursor-pointer hover:opacity-80 transition-opacity"
          onMouseMove={(e) => handleMouseMove(e, 'Rajasthan')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateClick('Rajasthan')}
        />

        {/* Gujarat */}
        <path
          d="M 120 290 L 200 295 L 210 360 L 150 380 L 110 350 Z"
          fill={getColorByLiteracy(78.0)}
          stroke="#fff"
          strokeWidth="2"
          className="cursor-pointer hover:opacity-80 transition-opacity"
          onMouseMove={(e) => handleMouseMove(e, 'Gujarat')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateClick('Gujarat')}
        />

        {/* Madhya Pradesh */}
        <path
          d="M 210 280 L 310 275 L 350 310 L 340 370 L 280 380 L 215 365 Z"
          fill={getColorByLiteracy(69.3)}
          stroke="#fff"
          strokeWidth="2"
          className="cursor-pointer hover:opacity-80 transition-opacity"
          onMouseMove={(e) => handleMouseMove(e, 'Madhya Pradesh')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateClick('Madhya Pradesh')}
        />

        {/* Maharashtra */}
        <path
          d="M 210 380 L 280 385 L 320 420 L 310 490 L 240 490 L 200 450 Z"
          fill={getColorByLiteracy(82.3)}
          stroke="#fff"
          strokeWidth="2"
          className="cursor-pointer hover:opacity-80 transition-opacity"
          onMouseMove={(e) => handleMouseMove(e, 'Maharashtra')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateClick('Maharashtra')}
        />

        {/* Bihar */}
        <path
          d="M 370 235 L 440 230 L 460 265 L 430 290 L 380 275 Z"
          fill={getColorByLiteracy(61.8)}
          stroke="#fff"
          strokeWidth="2"
          className="cursor-pointer hover:opacity-80 transition-opacity"
          onMouseMove={(e) => handleMouseMove(e, 'Bihar')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateClick('Bihar')}
        />

        {/* West Bengal */}
        <path
          d="M 430 290 L 480 285 L 500 320 L 490 360 L 450 355 L 420 325 Z"
          fill={getColorByLiteracy(76.3)}
          stroke="#fff"
          strokeWidth="2"
          className="cursor-pointer hover:opacity-80 transition-opacity"
          onMouseMove={(e) => handleMouseMove(e, 'West Bengal')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateClick('West Bengal')}
        />

        {/* Odisha */}
        <path
          d="M 380 340 L 450 335 L 460 390 L 430 420 L 380 410 Z"
          fill="#93c5fd"
          stroke="#fff"
          strokeWidth="2"
          className="cursor-pointer hover:opacity-80 transition-opacity"
          onMouseMove={(e) => handleMouseMove(e, 'Odisha')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateClick('Odisha')}
        />

        {/* Chhattisgarh */}
        <path
          d="M 340 320 L 380 325 L 385 370 L 350 385 L 330 365 Z"
          fill="#93c5fd"
          stroke="#fff"
          strokeWidth="2"
          className="cursor-pointer hover:opacity-80 transition-opacity"
          onMouseMove={(e) => handleMouseMove(e, 'Chhattisgarh')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateClick('Chhattisgarh')}
        />

        {/* Andhra Pradesh */}
        <path
          d="M 310 490 L 380 485 L 400 540 L 370 570 L 320 555 Z"
          fill={getColorByLiteracy(67.0)}
          stroke="#fff"
          strokeWidth="2"
          className="cursor-pointer hover:opacity-80 transition-opacity"
          onMouseMove={(e) => handleMouseMove(e, 'Andhra Pradesh')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateClick('Andhra Pradesh')}
        />

        {/* Telangana */}
        <path
          d="M 320 450 L 360 445 L 375 480 L 350 500 L 325 490 Z"
          fill="#93c5fd"
          stroke="#fff"
          strokeWidth="2"
          className="cursor-pointer hover:opacity-80 transition-opacity"
          onMouseMove={(e) => handleMouseMove(e, 'Telangana')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateClick('Telangana')}
        />

        {/* Karnataka */}
        <path
          d="M 240 490 L 310 495 L 320 555 L 280 590 L 230 570 Z"
          fill={getColorByLiteracy(75.4)}
          stroke="#fff"
          strokeWidth="2"
          className="cursor-pointer hover:opacity-80 transition-opacity"
          onMouseMove={(e) => handleMouseMove(e, 'Karnataka')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateClick('Karnataka')}
        />

        {/* Goa */}
        <path
          d="M 195 500 L 220 495 L 225 515 L 205 520 Z"
          fill="#93c5fd"
          stroke="#fff"
          strokeWidth="2"
          className="cursor-pointer hover:opacity-80 transition-opacity"
          onMouseMove={(e) => handleMouseMove(e, 'Goa')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateClick('Goa')}
        />

        {/* Tamil Nadu */}
        <path
          d="M 280 590 L 340 585 L 360 650 L 320 690 L 270 675 L 260 630 Z"
          fill={getColorByLiteracy(80.1)}
          stroke="#fff"
          strokeWidth="2"
          className="cursor-pointer hover:opacity-80 transition-opacity"
          onMouseMove={(e) => handleMouseMove(e, 'Tamil Nadu')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateClick('Tamil Nadu')}
        />

        {/* Kerala */}
        <path
          d="M 230 570 L 270 575 L 265 650 L 240 670 L 220 640 Z"
          fill="#93c5fd"
          stroke="#fff"
          strokeWidth="2"
          className="cursor-pointer hover:opacity-80 transition-opacity"
          onMouseMove={(e) => handleMouseMove(e, 'Kerala')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateClick('Kerala')}
        />

        {/* Northeast States (simplified as one region) */}
        <path
          d="M 500 230 L 570 225 L 590 265 L 575 310 L 520 315 L 490 280 Z"
          fill="#93c5fd"
          stroke="#fff"
          strokeWidth="2"
          className="cursor-pointer hover:opacity-80 transition-opacity"
          onMouseMove={(e) => handleMouseMove(e, 'Northeast States')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateClick('Northeast States')}
        />
      </svg>

      {/* Tooltip */}
      {hoveredState && stateInfo[hoveredState] && (
        <div
          className="absolute bg-white border border-gray-200 rounded-lg shadow-lg p-4 pointer-events-none z-10"
          style={{
            left: `${tooltipPosition.x + 10}px`,
            top: `${tooltipPosition.y + 10}px`,
          }}
        >
          <p className="font-semibold text-gray-900 mb-2">{hoveredState}</p>
          <div className="space-y-1 text-sm">
            <p className="text-gray-600">
              Literacy Rate: <span className="font-medium text-gray-900">{stateInfo[hoveredState].literacy}%</span>
            </p>
            <p className="text-gray-600">
              Total Schools: <span className="font-medium text-gray-900">{stateInfo[hoveredState].schools.toLocaleString()}</span>
            </p>
            <p className="text-gray-600">
              Students: <span className="font-medium text-gray-900">{stateInfo[hoveredState].students}</span>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
