import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAdminLoginMutation } from '@app/services/admin.services';
import { toast } from 'react-toastify';
import Button from '@components/Button';
import image from '@assets/images/auth.png';

function VendorLogin() {
  const [login, { isLoading }] = useAdminLoginMutation();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = {};
    if (!formData.email) newErrors.email = 'Email is required';
    if (!formData.password) newErrors.password = 'Password is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      await login(formData).unwrap();
      toast.success('Login successful!');
      navigate('//dashboard');
    } catch (error) {
      console.error('Login error:', error);
      const errorMessage =
        error.data?.message || 'Login failed. Please check your credentials.';
      toast.error(errorMessage);
    }
  };

  return (
    <section className="flex flex-col lg:flex-row items-center mt-10 mb-16 lg:mb-36 gap-10 lg:gap-32 px-6 lg:px-20">
      {/* Image */}
      <img
        src={image}
        className="hidden lg:block lg:w-3/5 rounded-lg"
        alt="background"
      />

      {/* Login Form */}
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-6 w-full max-w-md bg-white shadow-lg p-8 rounded-lg"
      >
        <div className="flex flex-col gap-2">
          <p className="text-3xl lg:text-4xl font-medium">Log in to Exclusive</p>
          <p className="font-medium text-gray-600">Enter your details below</p>
        </div>

        <div className="flex flex-col gap-4">
          <div>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Email"
              className={`p-3 text-sm border rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.email ? 'border-red-500' : 'border-gray-300'
              }`}
              disabled={isLoading}
            />
            {errors.email && (
              <p className="text-red-500 text-xs mt-1">{errors.email}</p>
            )}
          </div>

          <div>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Password"
              className={`p-3 border rounded-md text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.password ? 'border-red-500' : 'border-gray-300'
              }`}
              disabled={isLoading}
            />
            {errors.password && (
              <p className="text-red-500 text-xs mt-1">{errors.password}</p>
            )}
          </div>
        </div>

        <div className="flex flex-row justify-between items-center">
          <Button
            type="submit"
            text={isLoading ? 'Logging in...' : 'Login'}
            variant="primary"
            width="w-fit"
            disabled={isLoading}
          />
          <Link
            to="/reset-password"
            className="text-blue-600 text-sm p-2 hover:underline"
          >
            Forgot Password?
          </Link>
        </div>

        <p className="font-light text-center text-sm">
          Don't have an account?{' '}
          <Link
            to="/register"
            className="font-normal text-blue-600 hover:underline"
          >
            Sign Up
          </Link>
        </p>
      </form>
    </section>
  );
}

export default VendorLogin;
