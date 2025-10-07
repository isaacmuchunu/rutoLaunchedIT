import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const SettingsPage = () => {
  const [settings, setSettings] = useState({
    emailNotifications: true,
    promiseUpdates: true,
    weeklyDigest: false,
    theme: 'light'
  });

  const handleSettingChange = (setting, value) => {
    setSettings(prev => ({ ...prev, [setting]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Saving settings:', settings);
    // In a real app, this would save to backend
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <main className="container mx-auto p-4 max-w-2xl">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h1 className="text-3xl font-bold mb-6">Settings</h1>

          <form onSubmit={handleSubmit}>
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold mb-4">Notifications</h2>
                <div className="space-y-3">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={settings.emailNotifications}
                      onChange={(e) => handleSettingChange('emailNotifications', e.target.checked)}
                      className="mr-3"
                    />
                    Email notifications
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={settings.promiseUpdates}
                      onChange={(e) => handleSettingChange('promiseUpdates', e.target.checked)}
                      className="mr-3"
                    />
                    Promise status updates
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={settings.weeklyDigest}
                      onChange={(e) => handleSettingChange('weeklyDigest', e.target.checked)}
                      className="mr-3"
                    />
                    Weekly digest
                  </label>
                </div>
              </div>

              <div>
                <h2 className="text-xl font-semibold mb-4">Appearance</h2>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Theme
                  </label>
                  <select
                    value={settings.theme}
                    onChange={(e) => handleSettingChange('theme', e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="light">Light</option>
                    <option value="dark">Dark</option>
                    <option value="auto">Auto</option>
                  </select>
                </div>
              </div>

              <div>
                <h2 className="text-xl font-semibold mb-4">Account</h2>
                <div className="space-y-3">
                  <button
                    type="button"
                    className="w-full text-left p-3 border border-gray-300 rounded-md hover:bg-gray-50"
                  >
                    Change Password
                  </button>
                  <button
                    type="button"
                    className="w-full text-left p-3 border border-red-300 text-red-600 rounded-md hover:bg-red-50"
                  >
                    Delete Account
                  </button>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-md"
                >
                  Save Settings
                </button>
              </div>
            </div>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default SettingsPage;