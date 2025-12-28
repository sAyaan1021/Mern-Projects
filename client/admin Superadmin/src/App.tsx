import React, { useEffect } from 'react';
import { useAuth } from './contexts/AuthContext';
import SignIn from './components/SignIn';
import SuperAdminDashboardMain from './components/SuperAdminDashboardMain';
import AdminDashboard from './components/AdminDashboard';
import StateAdminDashboard from './components/StateAdminDashboard';

export interface Institution {
  id: string;
  name: string;
  aisheCode: string;
  institutionId: string;
  password: string;
  email: string;
  district: string;
  stateName: string;
  createdBy: string;
  createdAt: string;
}

export interface StateData {
  id: string;
  name: string;
  code: string;
  totalSchools: number;
  totalStudents: number;
  literacyRate: number;
  aserScore: number;
  ger: number;
  districts: {
    name: string;
    aserScore: number;
  }[];
  subjects: {
    mathematics: number;
    science: number;
    english: number;
    socialScience: number;
    hindi: number;
  };
  games: {
    cricket: number;
    football: number;
    basketball: number;
    athletics: number;
    kabaddi: number;
  };
  infrastructure: {
    smartClassrooms: number;
    libraries: number;
    laboratories: number;
    playgrounds: number;
  };
  enrollment: {
    primary: number;
    secondary: number;
    higherSecondary: number;
  };
}

export default function App() {
  const { user, isLoading, logout } = useAuth();

  useEffect(() => {
    // Initialize sample data for local state management (if needed)
    initializeSampleData();
  }, []);

  const initializeSampleData = () => {
    const sampleStates: StateData[] = [
      {
        id: '1',
        name: 'Maharashtra',
        code: 'MH',
        totalSchools: 98567,
        totalStudents: 18945632,
        literacyRate: 82.34,
        aserScore: 76.5,
        ger: 94.2,
        districts: [
          { name: 'Mumbai', aserScore: 82 },
          { name: 'Pune', aserScore: 79 },
          { name: 'Nagpur', aserScore: 75 },
          { name: 'Nashik', aserScore: 73 },
          { name: 'Aurangabad', aserScore: 71 }
        ],
        subjects: { mathematics: 78, science: 75, english: 80, socialScience: 82, hindi: 76 },
        games: { cricket: 85, football: 70, basketball: 65, athletics: 72, kabaddi: 80 },
        infrastructure: { smartClassrooms: 12500, libraries: 45000, laboratories: 38000, playgrounds: 52000 },
        enrollment: { primary: 8500000, secondary: 6200000, higherSecondary: 4245632 }
      },
      {
        id: '2',
        name: 'Karnataka',
        code: 'KA',
        totalSchools: 87654,
        totalStudents: 12345678,
        literacyRate: 75.36,
        aserScore: 78.2,
        ger: 96.5,
        districts: [
          { name: 'Bangalore Urban', aserScore: 84 },
          { name: 'Mysuru', aserScore: 80 },
          { name: 'Mangaluru', aserScore: 77 },
          { name: 'Hubballi', aserScore: 74 },
          { name: 'Belgaum', aserScore: 72 }
        ],
        subjects: { mathematics: 80, science: 78, english: 82, socialScience: 79, hindi: 72 },
        games: { cricket: 82, football: 75, basketball: 70, athletics: 76, kabaddi: 68 },
        infrastructure: { smartClassrooms: 10200, libraries: 38000, laboratories: 32000, playgrounds: 45000 },
        enrollment: { primary: 5500000, secondary: 4200000, higherSecondary: 2645678 }
      },
      {
        id: '3',
        name: 'Tamil Nadu',
        code: 'TN',
        totalSchools: 76543,
        totalStudents: 11234567,
        literacyRate: 80.09,
        aserScore: 79.8,
        ger: 97.1,
        districts: [
          { name: 'Chennai', aserScore: 85 },
          { name: 'Coimbatore', aserScore: 81 },
          { name: 'Madurai', aserScore: 78 },
          { name: 'Tiruchirappalli', aserScore: 76 },
          { name: 'Salem', aserScore: 74 }
        ],
        subjects: { mathematics: 82, science: 80, english: 85, socialScience: 83, hindi: 70 },
        games: { cricket: 88, football: 72, basketball: 68, athletics: 80, kabaddi: 75 },
        infrastructure: { smartClassrooms: 11500, libraries: 42000, laboratories: 35000, playgrounds: 48000 },
        enrollment: { primary: 5000000, secondary: 3800000, higherSecondary: 2434567 }
      },
      {
        id: '4',
        name: 'Uttar Pradesh',
        code: 'UP',
        totalSchools: 156789,
        totalStudents: 32456789,
        literacyRate: 67.68,
        subjects: { mathematics: 65, science: 63, english: 68, socialScience: 70, hindi: 78 },
        games: { cricket: 75, football: 60, basketball: 55, athletics: 65, kabaddi: 85 },
        infrastructure: { smartClassrooms: 15000, libraries: 65000, laboratories: 48000, playgrounds: 78000 },
        enrollment: { primary: 15000000, secondary: 10500000, higherSecondary: 6956789 }
      },
      {
        id: '5',
        name: 'Gujarat',
        code: 'GJ',
        totalSchools: 65432,
        totalStudents: 9876543,
        literacyRate: 78.03,
        subjects: { mathematics: 76, science: 74, english: 77, socialScience: 80, hindi: 75 },
        games: { cricket: 80, football: 68, basketball: 63, athletics: 70, kabaddi: 82 },
        infrastructure: { smartClassrooms: 9500, libraries: 35000, laboratories: 28000, playgrounds: 42000 },
        enrollment: { primary: 4500000, secondary: 3200000, higherSecondary: 2176543 }
      },
      {
        id: '6',
        name: 'Rajasthan',
        code: 'RJ',
        totalSchools: 89012,
        totalStudents: 14567890,
        literacyRate: 66.11,
        subjects: { mathematics: 68, science: 66, english: 70, socialScience: 72, hindi: 80 },
        games: { cricket: 78, football: 62, basketball: 58, athletics: 68, kabaddi: 88 },
        infrastructure: { smartClassrooms: 8800, libraries: 48000, laboratories: 35000, playgrounds: 55000 },
        enrollment: { primary: 7000000, secondary: 4800000, higherSecondary: 2767890 }
      },
      {
        id: '7',
        name: 'West Bengal',
        code: 'WB',
        totalSchools: 92345,
        totalStudents: 15678901,
        literacyRate: 76.26,
        subjects: { mathematics: 74, science: 72, english: 76, socialScience: 78, hindi: 68 },
        games: { cricket: 84, football: 88, basketball: 66, athletics: 74, kabaddi: 70 },
        infrastructure: { smartClassrooms: 10500, libraries: 52000, laboratories: 38000, playgrounds: 58000 },
        enrollment: { primary: 7500000, secondary: 5200000, higherSecondary: 2978901 }
      },
      {
        id: '8',
        name: 'Delhi',
        code: 'DL',
        totalSchools: 12345,
        totalStudents: 3456789,
        literacyRate: 86.21,
        subjects: { mathematics: 84, science: 82, english: 88, socialScience: 85, hindi: 80 },
        games: { cricket: 86, football: 78, basketball: 80, athletics: 82, kabaddi: 72 },
        infrastructure: { smartClassrooms: 5500, libraries: 8000, laboratories: 7200, playgrounds: 6500 },
        enrollment: { primary: 1500000, secondary: 1200000, higherSecondary: 756789 }
      },
      {
        id: '9',
        name: 'Odisha',
        code: 'OD',
        totalSchools: 78901,
        totalStudents: 11234890,
        literacyRate: 72.87,
        subjects: { mathematics: 70, science: 68, english: 72, socialScience: 74, hindi: 66 },
        games: { cricket: 76, football: 72, basketball: 60, athletics: 78, kabaddi: 85 },
        infrastructure: { smartClassrooms: 8200, libraries: 42000, laboratories: 32000, playgrounds: 48000 },
        enrollment: { primary: 5200000, secondary: 3800000, higherSecondary: 2234890 }
      },
      {
        id: '10',
        name: 'Chhattisgarh',
        code: 'CG',
        totalSchools: 56789,
        totalStudents: 8765432,
        literacyRate: 70.28,
        subjects: { mathematics: 68, science: 66, english: 69, socialScience: 71, hindi: 75 },
        games: { cricket: 72, football: 65, basketball: 58, athletics: 70, kabaddi: 82 },
        infrastructure: { smartClassrooms: 6500, libraries: 32000, laboratories: 25000, playgrounds: 38000 },
        enrollment: { primary: 4000000, secondary: 2900000, higherSecondary: 1865432 }
      },
      {
        id: '11',
        name: 'Andhra Pradesh',
        code: 'AP',
        totalSchools: 73456,
        totalStudents: 10876543,
        literacyRate: 67.41,
        subjects: { mathematics: 72, science: 70, english: 74, socialScience: 76, hindi: 64 },
        games: { cricket: 83, football: 68, basketball: 62, athletics: 75, kabaddi: 79 },
        infrastructure: { smartClassrooms: 9200, libraries: 39000, laboratories: 31000, playgrounds: 46000 },
        enrollment: { primary: 4800000, secondary: 3700000, higherSecondary: 2376543 }
      },
      {
        id: '12',
        name: 'Assam',
        code: 'AS',
        totalSchools: 54321,
        totalStudents: 7654321,
        literacyRate: 72.19,
        subjects: { mathematics: 69, science: 67, english: 71, socialScience: 73, hindi: 65 },
        games: { cricket: 74, football: 80, basketball: 58, athletics: 71, kabaddi: 76 },
        infrastructure: { smartClassrooms: 5800, libraries: 28000, laboratories: 22000, playgrounds: 35000 },
        enrollment: { primary: 3500000, secondary: 2600000, higherSecondary: 1554321 }
      },
      {
        id: '13',
        name: 'Arunachal Pradesh',
        code: 'AR',
        totalSchools: 8765,
        totalStudents: 987654,
        literacyRate: 65.38,
        subjects: { mathematics: 64, science: 62, english: 66, socialScience: 68, hindi: 60 },
        games: { cricket: 65, football: 75, basketball: 70, athletics: 80, kabaddi: 55 },
        infrastructure: { smartClassrooms: 1200, libraries: 4500, laboratories: 3800, playgrounds: 5200 },
        enrollment: { primary: 450000, secondary: 320000, higherSecondary: 217654 }
      },
      {
        id: '14',
        name: 'Bihar',
        code: 'BR',
        totalSchools: 123456,
        totalStudents: 24567890,
        literacyRate: 61.80,
        subjects: { mathematics: 62, science: 60, english: 64, socialScience: 66, hindi: 76 },
        games: { cricket: 73, football: 58, basketball: 52, athletics: 63, kabaddi: 87 },
        infrastructure: { smartClassrooms: 11000, libraries: 55000, laboratories: 42000, playgrounds: 68000 },
        enrollment: { primary: 12000000, secondary: 8500000, higherSecondary: 4067890 }
      },
      {
        id: '15',
        name: 'Goa',
        code: 'GA',
        totalSchools: 4567,
        totalStudents: 654321,
        literacyRate: 88.70,
        subjects: { mathematics: 86, science: 84, english: 90, socialScience: 87, hindi: 78 },
        games: { cricket: 82, football: 88, basketball: 76, athletics: 79, kabaddi: 62 },
        infrastructure: { smartClassrooms: 2100, libraries: 3200, laboratories: 2900, playgrounds: 3500 },
        enrollment: { primary: 280000, secondary: 220000, higherSecondary: 154321 }
      },
      {
        id: '16',
        name: 'Haryana',
        code: 'HR',
        totalSchools: 34567,
        totalStudents: 5432109,
        literacyRate: 75.55,
        subjects: { mathematics: 75, science: 73, english: 77, socialScience: 79, hindi: 81 },
        games: { cricket: 84, football: 70, basketball: 72, athletics: 76, kabaddi: 86 },
        infrastructure: { smartClassrooms: 6800, libraries: 18000, laboratories: 15000, playgrounds: 22000 },
        enrollment: { primary: 2500000, secondary: 1800000, higherSecondary: 1132109 }
      },
      {
        id: '17',
        name: 'Himachal Pradesh',
        code: 'HP',
        totalSchools: 23456,
        totalStudents: 1876543,
        literacyRate: 82.80,
        subjects: { mathematics: 79, science: 77, english: 81, socialScience: 83, hindi: 85 },
        games: { cricket: 76, football: 68, basketball: 65, athletics: 82, kabaddi: 70 },
        infrastructure: { smartClassrooms: 3500, libraries: 12000, laboratories: 9500, playgrounds: 15000 },
        enrollment: { primary: 850000, secondary: 620000, higherSecondary: 406543 }
      },
      {
        id: '18',
        name: 'Jammu and Kashmir',
        code: 'JK',
        totalSchools: 32109,
        totalStudents: 3456789,
        literacyRate: 67.16,
        subjects: { mathematics: 68, science: 66, english: 70, socialScience: 72, hindi: 74 },
        games: { cricket: 80, football: 75, basketball: 68, athletics: 73, kabaddi: 65 },
        infrastructure: { smartClassrooms: 4200, libraries: 16000, laboratories: 13000, playgrounds: 20000 },
        enrollment: { primary: 1600000, secondary: 1150000, higherSecondary: 706789 }
      },
      {
        id: '19',
        name: 'Jharkhand',
        code: 'JH',
        totalSchools: 67890,
        totalStudents: 9876543,
        literacyRate: 66.41,
        subjects: { mathematics: 66, science: 64, english: 67, socialScience: 69, hindi: 73 },
        games: { cricket: 72, football: 64, basketball: 56, athletics: 68, kabaddi: 81 },
        infrastructure: { smartClassrooms: 7200, libraries: 35000, laboratories: 27000, playgrounds: 42000 },
        enrollment: { primary: 4500000, secondary: 3200000, higherSecondary: 2176543 }
      },
      {
        id: '20',
        name: 'Kerala',
        code: 'KL',
        totalSchools: 45678,
        totalStudents: 5678901,
        literacyRate: 93.91,
        subjects: { mathematics: 88, science: 86, english: 92, socialScience: 89, hindi: 74 },
        games: { cricket: 85, football: 90, basketball: 73, athletics: 84, kabaddi: 68 },
        infrastructure: { smartClassrooms: 8900, libraries: 25000, laboratories: 21000, playgrounds: 28000 },
        enrollment: { primary: 2400000, secondary: 1900000, higherSecondary: 1378901 }
      },
      {
        id: '21',
        name: 'Madhya Pradesh',
        code: 'MP',
        totalSchools: 134567,
        totalStudents: 21234567,
        literacyRate: 69.32,
        subjects: { mathematics: 67, science: 65, english: 69, socialScience: 71, hindi: 77 },
        games: { cricket: 76, football: 62, basketball: 57, athletics: 67, kabaddi: 84 },
        infrastructure: { smartClassrooms: 13500, libraries: 58000, laboratories: 44000, playgrounds: 72000 },
        enrollment: { primary: 10000000, secondary: 7200000, higherSecondary: 4034567 }
      },
      {
        id: '22',
        name: 'Manipur',
        code: 'MN',
        totalSchools: 12345,
        totalStudents: 876543,
        literacyRate: 79.21,
        subjects: { mathematics: 76, science: 74, english: 78, socialScience: 80, hindi: 68 },
        games: { cricket: 70, football: 85, basketball: 75, athletics: 77, kabaddi: 62 },
        infrastructure: { smartClassrooms: 1800, libraries: 6500, laboratories: 5200, playgrounds: 7800 },
        enrollment: { primary: 400000, secondary: 290000, higherSecondary: 186543 }
      },
      {
        id: '23',
        name: 'Meghalaya',
        code: 'ML',
        totalSchools: 15678,
        totalStudents: 987654,
        literacyRate: 74.43,
        subjects: { mathematics: 71, science: 69, english: 75, socialScience: 77, hindi: 62 },
        games: { cricket: 68, football: 82, basketball: 72, athletics: 74, kabaddi: 58 },
        infrastructure: { smartClassrooms: 2100, libraries: 8200, laboratories: 6500, playgrounds: 9800 },
        enrollment: { primary: 450000, secondary: 330000, higherSecondary: 207654 }
      },
      {
        id: '24',
        name: 'Mizoram',
        code: 'MZ',
        totalSchools: 9876,
        totalStudents: 543210,
        literacyRate: 91.33,
        subjects: { mathematics: 85, science: 83, english: 89, socialScience: 86, hindi: 72 },
        games: { cricket: 66, football: 88, basketball: 80, athletics: 78, kabaddi: 54 },
        infrastructure: { smartClassrooms: 1500, libraries: 5200, laboratories: 4300, playgrounds: 6200 },
        enrollment: { primary: 240000, secondary: 180000, higherSecondary: 123210 }
      },
      {
        id: '25',
        name: 'Nagaland',
        code: 'NL',
        totalSchools: 11234,
        totalStudents: 765432,
        literacyRate: 79.55,
        subjects: { mathematics: 74, science: 72, english: 77, socialScience: 79, hindi: 66 },
        games: { cricket: 69, football: 84, basketball: 76, athletics: 80, kabaddi: 60 },
        infrastructure: { smartClassrooms: 1600, libraries: 5800, laboratories: 4700, playgrounds: 7100 },
        enrollment: { primary: 350000, secondary: 250000, higherSecondary: 165432 }
      },
      {
        id: '26',
        name: 'Punjab',
        code: 'PB',
        totalSchools: 43210,
        totalStudents: 6543210,
        literacyRate: 75.84,
        subjects: { mathematics: 76, science: 74, english: 78, socialScience: 80, hindi: 82 },
        games: { cricket: 87, football: 72, basketball: 70, athletics: 75, kabaddi: 85 },
        infrastructure: { smartClassrooms: 7500, libraries: 22000, laboratories: 18000, playgrounds: 27000 },
        enrollment: { primary: 3000000, secondary: 2100000, higherSecondary: 1443210 }
      },
      {
        id: '27',
        name: 'Sikkim',
        code: 'SK',
        totalSchools: 5432,
        totalStudents: 321098,
        literacyRate: 81.42,
        subjects: { mathematics: 77, science: 75, english: 79, socialScience: 81, hindi: 71 },
        games: { cricket: 64, football: 78, basketball: 68, athletics: 83, kabaddi: 56 },
        infrastructure: { smartClassrooms: 900, libraries: 2800, laboratories: 2300, playgrounds: 3500 },
        enrollment: { primary: 150000, secondary: 105000, higherSecondary: 66098 }
      },
      {
        id: '28',
        name: 'Telangana',
        code: 'TG',
        totalSchools: 65432,
        totalStudents: 9876543,
        literacyRate: 66.46,
        subjects: { mathematics: 71, science: 69, english: 73, socialScience: 75, hindi: 66 },
        games: { cricket: 84, football: 70, basketball: 65, athletics: 74, kabaddi: 80 },
        infrastructure: { smartClassrooms: 8500, libraries: 34000, laboratories: 28000, playgrounds: 41000 },
        enrollment: { primary: 4500000, secondary: 3300000, higherSecondary: 2076543 }
      },
      {
        id: '29',
        name: 'Tripura',
        code: 'TR',
        totalSchools: 13579,
        totalStudents: 876543,
        literacyRate: 87.22,
        subjects: { mathematics: 80, science: 78, english: 82, socialScience: 84, hindi: 73 },
        games: { cricket: 72, football: 81, basketball: 66, athletics: 75, kabaddi: 69 },
        infrastructure: { smartClassrooms: 2200, libraries: 7100, laboratories: 5800, playgrounds: 8500 },
        enrollment: { primary: 400000, secondary: 290000, higherSecondary: 186543 }
      },
      {
        id: '30',
        name: 'Uttarakhand',
        code: 'UK',
        totalSchools: 28765,
        totalStudents: 2345678,
        literacyRate: 78.82,
        subjects: { mathematics: 76, science: 74, english: 78, socialScience: 80, hindi: 83 },
        games: { cricket: 75, football: 68, basketball: 64, athletics: 79, kabaddi: 71 },
        infrastructure: { smartClassrooms: 4200, libraries: 15000, laboratories: 12000, playgrounds: 18000 },
        enrollment: { primary: 1100000, secondary: 780000, higherSecondary: 465678 }
      }
    ];
    
    // Add default ASER and GER data to states that don't have them
    const enhancedStates = sampleStates.map(state => {
      if (!state.aserScore) {
        // Generate ASER score based on literacy rate
        const aserScore = Math.min(95, Math.max(60, state.literacyRate * 0.9 + Math.random() * 5));
        const ger = Math.min(98, Math.max(85, state.literacyRate * 1.1 + Math.random() * 3));
        
        // Generate default districts if not present
        const districts = state.districts || [
          { name: `${state.name} District 1`, aserScore: Math.round(aserScore + 3) },
          { name: `${state.name} District 2`, aserScore: Math.round(aserScore + 1) },
          { name: `${state.name} District 3`, aserScore: Math.round(aserScore - 1) },
          { name: `${state.name} District 4`, aserScore: Math.round(aserScore - 3) },
          { name: `${state.name} District 5`, aserScore: Math.round(aserScore - 2) }
        ];
        
        return {
          ...state,
          aserScore: Math.round(aserScore * 10) / 10,
          ger: Math.round(ger * 10) / 10,
          districts
        };
      }
      return state;
    });
    
    localStorage.setItem('statesData', JSON.stringify(enhancedStates));
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <SignIn />;
  }

  // Convert API user format to component format
  const userForComponent = {
    id: user.id,
    name: user.admin_data ? `${user.admin_data.first_name} ${user.admin_data.last_name}` : user.username,
    email: user.email,
    password: '', // Not needed after login
    role: user.role === 'super_admin' ? 'superadmin' : (user.role === 'admin' ? 'admin' : 'admin'),
    stateName: user.state || undefined,
    permissions: {
      canViewAnalytics: true,
      canExportData: true,
      canManageStates: user.role === 'super_admin',
      canUploadData: true,
    },
    createdAt: user.created_at,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {user.role === 'super_admin' ? (
        <SuperAdminDashboardMain user={userForComponent} onLogout={logout} />
      ) : user.role === 'admin' && user.state ? (
        <StateAdminDashboard user={userForComponent} onLogout={logout} />
      ) : (
        <AdminDashboard user={userForComponent} onLogout={logout} />
      )}
    </div>
  );
}
