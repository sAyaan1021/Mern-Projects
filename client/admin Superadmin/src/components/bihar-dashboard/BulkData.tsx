import { useState } from 'react';
import { Download, Upload, FileText, AlertCircle, CheckCircle } from 'lucide-react';

interface BulkDataProps {
  selectedState: string;
}

export function BulkData({ selectedState }: BulkDataProps) {
  const [dragActive, setDragActive] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [fileName, setFileName] = useState<string>('');

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file: File) => {
    if (file.type === 'text/csv' || file.name.endsWith('.csv')) {
      setFileName(file.name);
      // Simulate upload
      setTimeout(() => {
        setUploadStatus('success');
      }, 1500);
    } else {
      setUploadStatus('error');
    }
  };

  const handleDownloadCurrent = () => {
    // Simulate download
    alert('Downloading current state data...');
  };

  const handleDownloadTemplate = () => {
    // Simulate download
    alert('Downloading CSV template...');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-1">Bulk Data Management - {selectedState}</h2>
          <p className="text-sm text-gray-600">Import and export educational data in bulk</p>
        </div>
      </div>

      {/* Download Section */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
        <div className="flex items-start gap-4 mb-6">
          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <Download className="w-6 h-6 text-blue-600" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 mb-2">Download Data</h3>
            <p className="text-sm text-gray-600">
              Download the current state data or a CSV template for bulk uploads.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={handleDownloadCurrent}
            className="flex items-center gap-3 p-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all group"
          >
            <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center group-hover:bg-blue-100 transition-colors">
              <FileText className="w-5 h-5 text-gray-600 group-hover:text-blue-600" />
            </div>
            <div className="flex-1 text-left">
              <p className="font-medium text-gray-900">Download Current Data</p>
              <p className="text-sm text-gray-500">Export all {selectedState} data</p>
            </div>
            <Download className="w-5 h-5 text-gray-400 group-hover:text-blue-600" />
          </button>

          <button
            onClick={handleDownloadTemplate}
            className="flex items-center gap-3 p-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all group"
          >
            <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center group-hover:bg-blue-100 transition-colors">
              <FileText className="w-5 h-5 text-gray-600 group-hover:text-blue-600" />
            </div>
            <div className="flex-1 text-left">
              <p className="font-medium text-gray-900">Download CSV Template</p>
              <p className="text-sm text-gray-500">Get the upload format</p>
            </div>
            <Download className="w-5 h-5 text-gray-400 group-hover:text-blue-600" />
          </button>
        </div>
      </div>

      {/* Upload Section */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
        <div className="flex items-start gap-4 mb-6">
          <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <Upload className="w-6 h-6 text-green-600" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 mb-2">Upload Bulk Data</h3>
            <p className="text-sm text-gray-600">
              Upload a CSV file with state education data. The file must follow the template format.
            </p>
          </div>
        </div>

        {/* Drag and Drop Area */}
        <div
          className={`relative border-2 border-dashed rounded-xl p-12 transition-all ${
            dragActive
              ? 'border-blue-500 bg-blue-50'
              : uploadStatus === 'success'
              ? 'border-green-500 bg-green-50'
              : uploadStatus === 'error'
              ? 'border-red-500 bg-red-50'
              : 'border-gray-300 bg-gray-50 hover:border-blue-400 hover:bg-blue-50'
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input
            type="file"
            accept=".csv"
            onChange={handleChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />

          <div className="text-center">
            {uploadStatus === 'idle' && (
              <>
                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-lg text-gray-700 mb-2">
                  Click to upload or drag and drop
                </p>
                <p className="text-sm text-gray-500">CSV files only (Max 10MB)</p>
              </>
            )}

            {uploadStatus === 'success' && (
              <>
                <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />
                <p className="text-lg text-green-700 mb-2">
                  File uploaded successfully!
                </p>
                <p className="text-sm text-green-600">{fileName}</p>
              </>
            )}

            {uploadStatus === 'error' && (
              <>
                <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
                <p className="text-lg text-red-700 mb-2">
                  Upload failed
                </p>
                <p className="text-sm text-red-600">Please upload a valid CSV file</p>
              </>
            )}
          </div>
        </div>

        {/* Status Actions */}
        {uploadStatus !== 'idle' && (
          <div className="mt-6 flex items-center justify-center gap-4">
            <button
              onClick={() => {
                setUploadStatus('idle');
                setFileName('');
              }}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Upload Another File
            </button>
            {uploadStatus === 'success' && (
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                Process Data
              </button>
            )}
          </div>
        )}
      </div>

      {/* Guidelines */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <div className="flex items-start gap-4">
          <AlertCircle className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
          <div>
            <h3 className="font-medium text-blue-900 mb-2">Upload Guidelines</h3>
            <ul className="space-y-1 text-sm text-blue-800">
              <li>• Ensure your CSV file follows the template format exactly</li>
              <li>• Maximum file size is 10MB</li>
              <li>• All required fields must be filled (Institution Name, AISHE Code, District)</li>
              <li>• Duplicate AISHE codes will be automatically merged</li>
              <li>• Invalid data rows will be skipped and reported in the upload summary</li>
              <li>• UTF-8 encoding is recommended for special characters</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Recent Uploads */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-200">
          <h3 className="font-semibold text-gray-900">Recent Uploads</h3>
          <p className="text-sm text-gray-600">Track your recent data upload history</p>
        </div>

        <div className="divide-y divide-gray-200">
          {[
            {
              fileName: 'bihar_institutions_2024.csv',
              date: 'Nov 27, 2024 10:30 AM',
              status: 'Success',
              records: 1847,
            },
            {
              fileName: 'student_enrollment_update.csv',
              date: 'Nov 26, 2024 3:15 PM',
              status: 'Success',
              records: 5230,
            },
            {
              fileName: 'district_literacy_data.csv',
              date: 'Nov 25, 2024 9:45 AM',
              status: 'Partial',
              records: 38,
            },
          ].map((upload, index) => (
            <div key={index} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-5 h-5 text-gray-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{upload.fileName}</p>
                    <p className="text-sm text-gray-500">{upload.date}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span
                    className={`inline-block px-2 py-1 text-xs rounded-full mb-1 ${
                      upload.status === 'Success'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-yellow-100 text-yellow-700'
                    }`}
                  >
                    {upload.status}
                  </span>
                  <p className="text-sm text-gray-600">{upload.records} records</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}