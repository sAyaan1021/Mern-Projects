import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { User, Mail, Phone, Camera, Briefcase } from 'lucide-react';
import { Textarea } from './ui/textarea';

export function ProfileScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState('');
  const [bio, setBio] = useState('');
  const [avatar, setAvatar] = useState('');

  useEffect(() => {
    // Load current user data from localStorage
    const currentUserData = localStorage.getItem('currentUser');
    if (currentUserData) {
      const user = JSON.parse(currentUserData);
      setName(user.name || 'Super Admin');
      setEmail(user.email || 'admin@gov.in');
      setPhone('+91 98765 43210');
      setDepartment('Ministry of Education');
      setBio('Super Administrator for the Unified Education Platform managing education analytics across India.');
    }
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    alert('Profile updated successfully!');
  };

  const handleAvatarChange = () => {
    alert('Avatar upload functionality would be implemented here');
  };

  return (
    <div className="max-w-3xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="w-5 h-5" />
            Profile Settings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-6">
            {/* Profile Photo Section */}
            <div className="flex flex-col items-center gap-4 pb-6 border-b border-gray-200">
              <div className="relative">
                <Avatar className="w-24 h-24">
                  <AvatarImage src={avatar} />
                  <AvatarFallback className="bg-blue-600 text-white">SA</AvatarFallback>
                </Avatar>
                <button
                  type="button"
                  onClick={handleAvatarChange}
                  className="absolute bottom-0 right-0 bg-blue-600 p-2 rounded-full text-white hover:bg-blue-700 shadow-lg"
                >
                  <Camera className="w-4 h-4" />
                </button>
              </div>
              <div className="text-center">
                <h3 className="text-gray-900">Profile Photo</h3>
                <p className="text-gray-600">JPG, PNG or GIF, max 2MB</p>
              </div>
            </div>

            {/* Form Fields */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                Save Changes
              </Button>
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Additional Info Card */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Account Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-gray-600 mb-1">Account Type</p>
              <p className="text-gray-900">Super Administrator</p>
            </div>
            <div>
              <p className="text-gray-600 mb-1">Account Status</p>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-green-100 text-green-800">
                Active
              </span>
            </div>
            <div>
              <p className="text-gray-600 mb-1">Member Since</p>
              <p className="text-gray-900">January 2024</p>
            </div>
            <div>
              <p className="text-gray-600 mb-1">Last Login</p>
              <p className="text-gray-900">Today at 10:30 AM</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
