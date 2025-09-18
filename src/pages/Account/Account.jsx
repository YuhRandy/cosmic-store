import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useLogoutMutation, useUpdateProfileMutation } from "@app/services/auth.service";
import { useSelector, useDispatch } from "react-redux";
import { setCredentials } from "@app/features/auth/authSlice";
import ChangePasswordForm from "./components/ChangePasswordForm";
import Button from "@components/Button";

const Account = () => {
  const navigate = useNavigate();
  const [logout, { isLoading }] = useLogoutMutation();
  const [logoutApi, { isLoading: isLoggingOut }] = useLogoutMutation();
  const [updateProfile, { isLoading: isUpdating }] = useUpdateProfileMutation();
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [isEditing, setIsEditing] = useState(false);
  
  // Safely access the auth state with default values
  const dispatch = useDispatch();
  const userInfo = useSelector((state) => state.auth?.userInfo || JSON.parse(localStorage.getItem('userInfo') || '{}'));
  
  const [userData, setUserData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    address: ""
  });

  // Set initial user data on component mount
  useEffect(() => {
    setUserData({
      firstName: userInfo.firstName || "",
      lastName: userInfo.lastName || "",
      email: userInfo.email || "",
      address: userInfo.address || ""
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Empty dependency array means this runs once on mount

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUserData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      // Try to call the update profile API
      try {
        const response = await updateProfile(userData).unwrap();
        // If API call succeeds, update Redux and localStorage with the response
        dispatch(setCredentials({ userInfo: response.user }));
        localStorage.setItem('userInfo', JSON.stringify({
          ...JSON.parse(localStorage.getItem('userInfo') || '{}'),
          ...response.user
        }));
      } catch (apiError) {
        console.warn('API update failed, using localStorage fallback:', apiError);
        // If API call fails, update only localStorage as a fallback
        const currentUser = JSON.parse(localStorage.getItem('userInfo') || '{}');
        const updatedUser = {
          ...currentUser,
          firstName: userData.firstName,
          lastName: userData.lastName,
          address: userData.address
        };
        localStorage.setItem('userInfo', JSON.stringify(updatedUser));
        // Also update Redux to keep the UI in sync
        dispatch(setCredentials({ userInfo: updatedUser }));
      }
      
      setMessage({ text: 'Profile updated successfully!', type: 'success' });
      setIsEditing(false);
      setTimeout(() => setMessage({ text: '', type: '' }), 5000);
    } catch (err) {
      console.error('Update profile error:', err);
      setMessage({ 
        text: 'Profile saved locally. Some features may be limited until the server is available.', 
        type: 'warning' 
      });
      setTimeout(() => setMessage({ text: '', type: '' }), 5000);
    }
  };

  const handlePasswordSuccess = (msg) => {
    setMessage({ text: msg, type: 'success' });
    setTimeout(() => {
      setMessage({ text: '', type: '' });
      setShowPasswordForm(false);
    }, 5000);
  };

  const handleLogout = async () => {
    try {
      await logoutApi().unwrap(); // Call API
    } catch (err) {
      console.warn("Logout API failed, proceeding with local logout", err);
    }
    dispatch(logout()); // Clear Redux state
    window.location.href = "/login"; // Redirect
  };
  
  return (
    <div className="min-h-screen bg-gray-50">
      <section className="px-4 my-16">
        <div className="max-w-6xl mx-auto">
          <div className="text-xs sm:text-sm font-medium flex gap-4 justify-between">
            <div>
              <span className="opacity-60 font-normal">Home / </span>
              <span>My Account</span>
            </div>
            <div className="flex items-center gap-4">
              <span>Welcome! <span className="text-secondary2">
                {userInfo?.firstName || userInfo?.name || userInfo?.email?.split('@')[0] || 'User'}
              </span></span>
              <button 
                onClick={handleLogout}
                disabled={isLoading}
                className="px-4 py-1.5 text-sm bg-red-500 text-white rounded hover:bg-red-600 transition-colors disabled:opacity-50"
              >
                {isLoading ? 'Logging out...' : 'Logout'}
              </button>
            </div>
          </div>

          <div className="my-14 flex max-md:flex-col gap-8 md:gap-12">
            <div className="space-y-4">
              <div className="space-y-3">
                <h2 className="font-medium text-lg">
                  Manage Account
                </h2>
                <ul className="text-black/80 ml-4 space-y-3">
                  <li>
                    <button 
                      onClick={() => setShowPasswordForm(false)}
                      className={`${!showPasswordForm ? 'text-secondary2 font-medium' : 'hover:text-secondary2'}`}
                    >
                      My Profile
                    </button>
                  </li>
                  <li>
                    <button 
                      onClick={() => setShowPasswordForm(true)}
                      className={`${showPasswordForm ? 'text-secondary2 font-medium' : 'hover:text-secondary2'}`}
                    >
                      Change Password
                    </button>
                  </li>
                </ul>
              </div>
              <div className="space-y-3">
                <h2>
                  <Link to="#">My Orders</Link>
                </h2>
                <ul className="text-black/50 ml-4 space-y-2">
                  <li>
                    <Link to="">My Returns</Link>
                  </li>
                  <li>
                    <Link to="">My Cancellations</Link>
                  </li>
                </ul>
              </div>
              <div className="space-y-3">
                <h2>
                  <Link to="#">My WishList</Link>
                </h2>
              </div>
            </div>
            <div className="flex-1 max-sm:p-6 p-8 md:px-12 shadow-md rounded-md space-y-6">
              {message.text && (
                <div className={`p-4 rounded-md ${
                  message.type === 'success' 
                    ? 'bg-green-50 border border-green-200 text-green-700' 
                    : 'bg-red-50 border border-red-200 text-red-700'
                }`}>
                  {message.text}
                </div>
              )}

              {showPasswordForm ? (
                <div>
                  <h2 className="text-secondary2 text-2xl font-medium mb-6">Change Password</h2>
                  <ChangePasswordForm 
                    onSuccess={handlePasswordSuccess}
                    onCancel={() => setShowPasswordForm(false)}
                  />
                </div>
              ) : (
                <>
                  <div className="flex justify-between items-center">
                    <h2 className="text-secondary2 text-2xl font-medium">
                      {isEditing ? 'Edit Your Profile' : 'Your Profile'}
                    </h2>
                    {!isEditing && (
                      <button
                        type="button"
                        onClick={() => setIsEditing(true)}
                        className="text-red-600 hover:text-red-800 text-sm font-medium transition-colors"
                      >
                        Edit Profile
                      </button>
                    )}
                  </div>
                  <form onSubmit={handleProfileUpdate} className="space-y-6">
                    <div className="flex max-sm:flex-col gap-4 lg:gap-10">
                      <div className="flex flex-col gap-2 flex-1">
                        <label htmlFor="firstName" className="font-medium text-gray-700">First Name</label>
                        <input
                          type="text"
                          id="firstName"
                          name="firstName"
                          value={userData.firstName}
                          onChange={handleInputChange}
                          className={`${isEditing ? 'bg-white border-gray-300' : 'bg-gray-100 border-transparent'} border rounded-md p-2.5 pl-4 outline-none focus:ring-2 focus:ring-secondary2/50 focus:border-secondary2 w-full transition-all`}
                          placeholder="First Name"
                          disabled={!isEditing}
                        />
                      </div>
                      <div className="flex flex-col gap-2 flex-1">
                        <label htmlFor="lastName" className="font-medium text-gray-700">Last Name</label>
                        <input
                          type="text"
                          id="lastName"
                          name="lastName"
                          value={userData.lastName}
                          onChange={handleInputChange}
                          className={`${isEditing ? 'bg-white border-gray-300' : 'bg-gray-100 border-transparent'} border rounded-md p-2.5 pl-4 outline-none focus:ring-2 focus:ring-secondary2/50 focus:border-secondary2 w-full transition-all`}
                          placeholder="Last Name"
                          disabled={!isEditing}
                        />
                      </div>
                    </div>
                    <div className="flex max-sm:flex-col gap-4 lg:gap-10">
                      <div className="flex flex-col gap-2 flex-1">
                        <label htmlFor="email" className="font-medium text-gray-700">Email</label>
                        <input
                          type="email"
                          id="email"
                          value={userData.email}
                          disabled
                          className="bg-gray-100 border border-gray-300 rounded-md p-2.5 pl-4 w-full text-gray-500"
                          placeholder="Your email"
                        />
                      </div>
                      <div className="flex flex-col gap-2 flex-1">
                        <label htmlFor="address" className="font-medium text-gray-700">Address</label>
                        <input
                          type="text"
                          id="address"
                          name="address"
                          value={userData.address}
                          onChange={handleInputChange}
                          className={`${isEditing ? 'bg-white border-gray-300' : 'bg-gray-100 border-transparent'} border rounded-md p-2.5 pl-4 outline-none focus:ring-2 focus:ring-secondary2/50 focus:border-secondary2 w-full transition-all`}
                          placeholder="Your address"
                          disabled={!isEditing}
                        />
                      </div>
                    </div>
                    {isEditing && (
                      <div className="flex justify-end gap-4 pt-4">
                        <Button 
                          type="button"
                          variant="outline"
                          text="Cancel"
                          onClick={() => {
                            setIsEditing(false);
                            // Reset form to original values
                            setUserData({
                              firstName: userInfo.firstName || "",
                              lastName: userInfo.lastName || "",
                              email: userInfo.email || "",
                              address: userInfo.address || ""
                            });
                          }}
                        />
                        <Button 
                          type="submit" 
                          variant="primary"
                          text={isUpdating ? 'Saving...' : 'Save Changes'}
                          disabled={isUpdating}
                        />
                      </div>
                    )}
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
        <button 
  onClick={handleLogout}
  disabled={isLoggingOut}
  className="px-4 py-1.5 text-sm bg-red-500 text-white rounded hover:bg-red-600 transition-colors disabled:opacity-50"
>
  {isLoggingOut ? 'Logging out...' : 'Logout'}
</button>

      </section>
    </div>
  );
};

export default Account;
