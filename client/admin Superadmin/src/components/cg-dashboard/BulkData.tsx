import { useState } from 'react';
import { Download, Upload, FileText, AlertCircle, CheckCircle2 } from 'lucide-react';

export function BulkData() {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileUpload(files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileUpload(files[0]);
    }
  };

  const handleFileUpload = (file: File) => {
    if (file.type === 'text/csv' || file.name.endsWith('.csv')) {
      setUploadedFile(file);
      setUploadStatus('success');
      
      setTimeout(() => {
        console.log('Processing file:', file.name);
      }, 1000);
    } else {
      setUploadStatus('error');
      setTimeout(() => setUploadStatus('idle'), 3000);
    }
  };

  const handleDownloadCurrentData = () => {
    // Sample current data with all institutions
    const currentData = [
      ['Institution Name', 'AISHE Code', 'District', 'Type', 'Contact Email', 'Student Count', 'Literacy Rate (%)', 'Faculty Count', 'Established Year'],
      ['Pt. Ravishankar Shukla University', 'U-0123', 'Raipur', 'University', 'contact@prsu.ac.in', '15420', '78.5', '420', '1964'],
      ['Govt. Engineering College Raipur', 'C-0456', 'Raipur', 'College', 'info@gecraipur.ac.in', '2800', '85.2', '185', '1956'],
      ['Indira Gandhi Agriculture University', 'U-0789', 'Raipur', 'University', 'admin@igau.edu.in', '8900', '76.8', '320', '1987'],
      ['MATS University', 'U-1234', 'Raipur', 'University', 'info@matsuniversity.ac.in', '6200', '79.3', '245', '2006'],
      ['Govt. College Bilaspur', 'C-2345', 'Bilaspur', 'College', 'contact@gcbilaspur.ac.in', '3500', '81.2', '165', '1944'],
      ['NIT Raipur', 'C-3456', 'Raipur', 'College', 'admin@nitrr.ac.in', '4200', '88.9', '280', '1956'],
      ['IIM Raipur', 'C-4567', 'Raipur', 'College', 'info@iimraipur.ac.in', '1200', '92.5', '95', '2010'],
      ['Hidayatullah National Law University', 'U-5678', 'Raipur', 'University', 'contact@hnlu.ac.in', '850', '91.2', '68', '2003'],
      ['AIIMS Raipur', 'C-6789', 'Raipur', 'College', 'admin@aiimsraipur.edu.in', '1500', '94.1', '420', '2012'],
      ['Govt. College Jagdalpur', 'C-7890', 'Bastar', 'College', 'info@gcjagdalpur.ac.in', '2100', '68.4', '98', '1968'],
      ['Govt. Engineering College Bilaspur', 'C-8901', 'Bilaspur', 'College', 'contact@gecbilaspur.ac.in', '1800', '82.7', '125', '1986'],
      ['Kushabhau Thakre University', 'U-9012', 'Raipur', 'University', 'admin@ktu.ac.in', '7200', '77.6', '285', '1983'],
      ['Dr. C.V. Raman University', 'U-0135', 'Bilaspur', 'University', 'info@cvru.ac.in', '5800', '75.9', '220', '2006'],
      ['Govt. College Durg', 'C-1357', 'Durg', 'College', 'contact@gcdurg.ac.in', '2900', '79.8', '142', '1958'],
      ['Govt. College Rajnandgaon', 'C-2468', 'Rajnandgaon', 'College', 'info@gcrajnandgaon.ac.in', '2400', '78.2', '115', '1963'],
      ['Govt. Dental College Raipur', 'C-3579', 'Raipur', 'College', 'admin@gdcraipur.ac.in', '320', '89.5', '85', '2004'],
      ['Govt. Ayurvedic College Raipur', 'C-4680', 'Raipur', 'College', 'contact@gacraipur.ac.in', '480', '84.3', '65', '1958'],
      ['Govt. Homeopathic College Raipur', 'C-5791', 'Raipur', 'College', 'info@ghcraipur.ac.in', '290', '82.1', '42', '1973'],
      ['Govt. Nursing College Raipur', 'C-6802', 'Raipur', 'College', 'admin@gncraipur.ac.in', '640', '87.6', '78', '1982'],
      ['Govt. Polytechnic Raipur', 'C-7913', 'Raipur', 'College', 'contact@gpraipur.ac.in', '1850', '81.4', '125', '1963'],
    ];

    // Convert to CSV
    const csvContent = currentData.map(row => row.join(',')).join('\n');
    
    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `chhattisgarh_education_data_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadTemplate = () => {
    // CSV Template with headers and example rows
    const templateData = [
      ['Institution Name', 'AISHE Code', 'District', 'Type', 'Contact Email', 'Student Count', 'Literacy Rate (%)', 'Faculty Count', 'Established Year'],
      ['Example University Name', 'U-XXXX', 'District Name', 'University/College', 'email@example.com', '5000', '75.5', '200', '2000'],
      ['Example College Name', 'C-XXXX', 'District Name', 'College', 'contact@example.com', '2000', '80.0', '100', '1995'],
    ];

    // Convert to CSV
    const csvContent = templateData.map(row => row.join(',')).join('\n');
    
    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', 'education_data_template.csv');
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-gray-900 mb-2">Bulk Data Management</h2>
        <p className="text-gray-600">Import and export educational data in bulk</p>
      </div>

      {/* Download Section */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-start gap-4 mb-6">
          <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
            <Download className="w-6 h-6 text-blue-600" />
          </div>
          <div className="flex-1">
            <h3 className="text-gray-900 mb-2">Download Data</h3>
            <p className="text-sm text-gray-600">
              Download the current state data or a CSV template for bulk uploads.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={handleDownloadCurrentData}
            className="flex items-center justify-center gap-3 px-6 py-4 border-2 border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
          >
            <Download className="w-5 h-5" />
            <span>Download Current Data</span>
          </button>

          <button
            onClick={handleDownloadTemplate}
            className="flex items-center justify-center gap-3 px-6 py-4 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <FileText className="w-5 h-5" />
            <span>Download CSV Template</span>
          </button>
        </div>

        <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-100">
          <div className="flex gap-3">
            <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-blue-900 mb-1">Data Format Information</p>
              <p className="text-xs text-blue-700">
                The downloaded data will include all institutions, students, and performance metrics for your state. 
                The template file contains the required column headers and example data formats.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Upload Section */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-start gap-4 mb-6">
          <div className="w-12 h-12 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0">
            <Upload className="w-6 h-6 text-green-600" />
          </div>
          <div className="flex-1">
            <h3 className="text-gray-900 mb-2">Upload Bulk Data</h3>
            <p className="text-sm text-gray-600">
              Upload a CSV file with state education data. The file must follow the template format.
            </p>
          </div>
        </div>

        {/* Drag and Drop Area */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`relative border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
            isDragging
              ? 'border-blue-500 bg-blue-50'
              : uploadStatus === 'success'
              ? 'border-green-500 bg-green-50'
              : uploadStatus === 'error'
              ? 'border-red-500 bg-red-50'
              : 'border-gray-300 hover:border-gray-400'
          }`}
        >
          <input
            type="file"
            accept=".csv"
            onChange={handleFileSelect}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />

          {uploadStatus === 'idle' && (
            <>
              <Upload className={`w-12 h-12 mx-auto mb-4 ${isDragging ? 'text-blue-600' : 'text-gray-400'}`} />
              <p className="text-gray-900 mb-2">
                {isDragging ? 'Drop your file here' : 'Click to upload or drag and drop'}
              </p>
              <p className="text-sm text-gray-500">CSV files only (Max 10MB)</p>
            </>
          )}

          {uploadStatus === 'success' && uploadedFile && (
            <>
              <CheckCircle2 className="w-12 h-12 text-green-600 mx-auto mb-4" />
              <p className="text-gray-900 mb-2">File uploaded successfully!</p>
              <p className="text-sm text-gray-600">{uploadedFile.name}</p>
              <p className="text-xs text-gray-500 mt-1">
                {(uploadedFile.size / 1024).toFixed(2)} KB
              </p>
            </>
          )}

          {uploadStatus === 'error' && (
            <>
              <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
              <p className="text-gray-900 mb-2">Invalid file format</p>
              <p className="text-sm text-red-600">Please upload a CSV file only</p>
            </>
          )}
        </div>

        {uploadedFile && uploadStatus === 'success' && (
          <div className="mt-6">
            <button className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              Process Upload
            </button>
          </div>
        )}

        {/* Upload Guidelines */}
        <div className="mt-6 p-4 bg-amber-50 rounded-lg border border-amber-100">
          <div className="flex gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-amber-900 mb-2">Upload Guidelines</p>
              <ul className="text-xs text-amber-700 space-y-1">
                <li>• Ensure your CSV file follows the template format</li>
                <li>• Column headers must match exactly (case-sensitive)</li>
                <li>• All required fields must be filled</li>
                <li>• Duplicate AISHE codes will be flagged for review</li>
                <li>• The upload process may take a few minutes for large files</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Uploads */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h3 className="text-gray-900 mb-4">Recent Upload History</h3>
        
        <div className="space-y-3">
          {[
            { name: 'state_data_november_2025.csv', date: '2025-11-28', status: 'Completed', records: 2547 },
            { name: 'district_enrollment_update.csv', date: '2025-11-25', status: 'Completed', records: 1230 },
            { name: 'institution_data_q4.csv', date: '2025-11-20', status: 'Completed', records: 456 },
          ].map((upload, index) => (
            <div key={index} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-900">{upload.name}</p>
                  <p className="text-xs text-gray-500">{upload.records} records processed</p>
                </div>
              </div>
              <div className="text-right">
                <span className="inline-flex px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs">
                  {upload.status}
                </span>
                <p className="text-xs text-gray-500 mt-1">{upload.date}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
