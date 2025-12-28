import { useState, useRef } from 'react';
import { Upload, Download, FileText, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { StateData } from '../App';

interface BulkDataManagerProps {
  canUpload?: boolean;
}

export default function BulkDataManager({ canUpload = true }: BulkDataManagerProps) {
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [uploadMessage, setUploadMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDownloadTemplate = () => {
    const template = [
      ['State ID', 'State Name', 'State Code', 'Total Schools', 'Total Students', 'Literacy Rate', 'Math Score', 'Science Score', 'English Score', 'Social Science Score', 'Hindi Score'],
      ['1', 'Example State', 'EX', '10000', '2000000', '75.5', '80', '78', '82', '79', '76']
    ];

    const csvContent = template.map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `state-data-template-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadCurrentData = () => {
    const statesData = localStorage.getItem('statesData');
    if (!statesData) {
      alert('No data available to download');
      return;
    }

    const states: StateData[] = JSON.parse(statesData);
    
    // Convert to CSV format
    const headers = ['State ID', 'State Name', 'State Code', 'Total Schools', 'Total Students', 'Literacy Rate', 'Math Score', 'Science Score', 'English Score', 'Social Science Score', 'Hindi Score'];
    const rows = states.map(state => [
      state.id,
      state.name,
      state.code,
      state.totalSchools.toString(),
      state.totalStudents.toString(),
      state.literacyRate.toString(),
      state.subjects.mathematics.toString(),
      state.subjects.science.toString(),
      state.subjects.english.toString(),
      state.subjects.socialScience.toString(),
      state.subjects.hindi.toString()
    ]);

    const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `state-data-export-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      setUploadStatus('error');
      setUploadMessage('Please upload a CSV file');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const lines = content.split('\n');
        
        if (lines.length < 2) {
          throw new Error('CSV file is empty or invalid');
        }

        // Parse CSV (simple parsing - assumes no commas in values)
        const headers = lines[0].split(',');
        const newStates: StateData[] = [];

        for (let i = 1; i < lines.length; i++) {
          const line = lines[i].trim();
          if (!line) continue;

          const values = line.split(',');
          if (values.length < 11) continue;

          const state: StateData = {
            id: values[0],
            name: values[1],
            code: values[2],
            totalSchools: parseInt(values[3]),
            totalStudents: parseInt(values[4]),
            literacyRate: parseFloat(values[5]),
            subjects: {
              mathematics: parseFloat(values[6]),
              science: parseFloat(values[7]),
              english: parseFloat(values[8]),
              socialScience: parseFloat(values[9]),
              hindi: parseFloat(values[10])
            },
            games: {
              cricket: 75,
              football: 70,
              basketball: 65,
              athletics: 72,
              kabaddi: 78
            },
            infrastructure: {
              smartClassrooms: Math.floor(parseInt(values[3]) * 0.15),
              libraries: Math.floor(parseInt(values[3]) * 0.45),
              laboratories: Math.floor(parseInt(values[3]) * 0.35),
              playgrounds: Math.floor(parseInt(values[3]) * 0.55)
            },
            enrollment: {
              primary: Math.floor(parseInt(values[4]) * 0.45),
              secondary: Math.floor(parseInt(values[4]) * 0.35),
              higherSecondary: Math.floor(parseInt(values[4]) * 0.20)
            }
          };

          newStates.push(state);
        }

        if (newStates.length === 0) {
          throw new Error('No valid data found in CSV');
        }

        // Merge with existing data
        const existingData = localStorage.getItem('statesData');
        const existingStates: StateData[] = existingData ? JSON.parse(existingData) : [];
        
        // Update existing or add new
        newStates.forEach(newState => {
          const index = existingStates.findIndex(s => s.id === newState.id);
          if (index >= 0) {
            existingStates[index] = newState;
          } else {
            existingStates.push(newState);
          }
        });

        localStorage.setItem('statesData', JSON.stringify(existingStates));

        setUploadStatus('success');
        setUploadMessage(`Successfully uploaded data for ${newStates.length} state(s)`);
        
        // Reload the page after 2 seconds to reflect changes
        setTimeout(() => {
          window.location.reload();
        }, 2000);

      } catch (error) {
        setUploadStatus('error');
        setUploadMessage(error instanceof Error ? error.message : 'Failed to parse CSV file');
      }
    };

    reader.onerror = () => {
      setUploadStatus('error');
      setUploadMessage('Failed to read file');
    };

    reader.readAsText(file);
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Upload Status */}
      {uploadStatus !== 'idle' && (
        <div className={`rounded-xl p-4 flex items-center gap-3 ${
          uploadStatus === 'success' 
            ? 'bg-green-50 border border-green-200' 
            : 'bg-red-50 border border-red-200'
        }`}>
          {uploadStatus === 'success' ? (
            <CheckCircle className="w-5 h-5 text-green-600" />
          ) : (
            <XCircle className="w-5 h-5 text-red-600" />
          )}
          <p className={uploadStatus === 'success' ? 'text-green-800' : 'text-red-800'}>
            {uploadMessage}
          </p>
        </div>
      )}

      {/* Download Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-4">
          <Download className="w-6 h-6 text-blue-600" />
          <h3 className="text-gray-900">Download Data</h3>
        </div>
        <p className="text-gray-600 mb-6">
          Download the current state data or a CSV template for bulk uploads.
        </p>
        <div className="flex flex-wrap gap-4">
          <button
            onClick={handleDownloadCurrentData}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Download className="w-5 h-5" />
            Download Current Data
          </button>
          <button
            onClick={handleDownloadTemplate}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <FileText className="w-5 h-5" />
            Download CSV Template
          </button>
        </div>
      </div>

      {/* Upload Section */}
      {canUpload && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-4">
            <Upload className="w-6 h-6 text-green-600" />
            <h3 className="text-gray-900">Upload Bulk Data</h3>
          </div>
          <p className="text-gray-600 mb-6">
            Upload a CSV file with state education data. The file must follow the template format.
          </p>

          {/* Upload Area */}
          <div
            onClick={triggerFileInput}
            className="border-2 border-dashed border-gray-300 rounded-xl p-12 text-center hover:border-blue-500 hover:bg-blue-50 transition-all cursor-pointer"
          >
            <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-900 mb-2">Click to upload or drag and drop</p>
            <p className="text-gray-600">CSV files only</p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleFileUpload}
              className="hidden"
            />
          </div>

          {/* Instructions */}
          <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex gap-3">
              <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-blue-900 mb-2">Upload Instructions:</p>
                <ul className="text-blue-800 space-y-1 list-disc list-inside">
                  <li>Download the CSV template first to see the required format</li>
                  <li>Fill in the data following the same column structure</li>
                  <li>Ensure all numeric values are valid numbers</li>
                  <li>State codes should be 2-letter abbreviations</li>
                  <li>Scores should be between 0-100</li>
                  <li>If a state ID already exists, it will be updated</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Data Format Guide */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-gray-900 mb-4">CSV Format Guide</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left text-gray-700 border">Column</th>
                <th className="px-4 py-2 text-left text-gray-700 border">Type</th>
                <th className="px-4 py-2 text-left text-gray-700 border">Description</th>
                <th className="px-4 py-2 text-left text-gray-700 border">Example</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="px-4 py-2 border text-gray-900">State ID</td>
                <td className="px-4 py-2 border text-gray-700">Text</td>
                <td className="px-4 py-2 border text-gray-700">Unique identifier</td>
                <td className="px-4 py-2 border text-gray-700">1</td>
              </tr>
              <tr className="bg-gray-50">
                <td className="px-4 py-2 border text-gray-900">State Name</td>
                <td className="px-4 py-2 border text-gray-700">Text</td>
                <td className="px-4 py-2 border text-gray-700">Full state name</td>
                <td className="px-4 py-2 border text-gray-700">Maharashtra</td>
              </tr>
              <tr>
                <td className="px-4 py-2 border text-gray-900">State Code</td>
                <td className="px-4 py-2 border text-gray-700">Text</td>
                <td className="px-4 py-2 border text-gray-700">2-letter code</td>
                <td className="px-4 py-2 border text-gray-700">MH</td>
              </tr>
              <tr className="bg-gray-50">
                <td className="px-4 py-2 border text-gray-900">Total Schools</td>
                <td className="px-4 py-2 border text-gray-700">Number</td>
                <td className="px-4 py-2 border text-gray-700">Count of schools</td>
                <td className="px-4 py-2 border text-gray-700">98567</td>
              </tr>
              <tr>
                <td className="px-4 py-2 border text-gray-900">Total Students</td>
                <td className="px-4 py-2 border text-gray-700">Number</td>
                <td className="px-4 py-2 border text-gray-700">Count of students</td>
                <td className="px-4 py-2 border text-gray-700">18945632</td>
              </tr>
              <tr className="bg-gray-50">
                <td className="px-4 py-2 border text-gray-900">Literacy Rate</td>
                <td className="px-4 py-2 border text-gray-700">Decimal</td>
                <td className="px-4 py-2 border text-gray-700">Percentage (0-100)</td>
                <td className="px-4 py-2 border text-gray-700">82.34</td>
              </tr>
              <tr>
                <td className="px-4 py-2 border text-gray-900">Subject Scores</td>
                <td className="px-4 py-2 border text-gray-700">Number</td>
                <td className="px-4 py-2 border text-gray-700">5 columns for each subject (0-100)</td>
                <td className="px-4 py-2 border text-gray-700">78, 75, 80, 82, 76</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}