import Button from "@components/Button";
import { Link, useNavigate } from "react-router-dom";
import { useLoginMutation } from "@app/services/auth.service";
import { useDispatch } from "react-redux";
import { setCredentials } from "@app/features/auth/authSlice";
import { toast } from "react-toastify";
import { useState } from "react";

function LoginForm() {
  const [login, { isLoading }] = useLoginMutation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = {};
    if (!formData.email) newErrors.email = "Email is required";
    if (!formData.password) newErrors.password = "Password is required";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      const response = await login(formData).unwrap();
      console.log("Login response:", response);
      dispatch(setCredentials({
        userInfo: response.data?.user,
        token: response.data?.access_token,
        refreshToken: response.data?.refresh_token, // Include refresh_token
      }));
      toast.success("Login successful!");
      navigate("/dashboard"); // Redirect to vendor dashboard
    } catch (error) {
      console.error("Login error:", error);
      const errorMessage =
        error.status === 500
          ? "Server error. Please try again later or contact support."
          : error.data?.message || "Login failed. Please check your credentials.";
      toast.error(errorMessage);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-8 w-full p-8 lg:p-0">
      <div className="flex flex-col gap-4">
        <p className="text-4xl font-medium">Log in to Exclusive</p>
        <p className="font-medium">Enter your details below</p>
      </div>

      <div className="flex flex-col gap-6">
        <div>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Email"
            className={`p-2 text-sm border-b-2 w-full ${errors.email ? "border-red-500" : "border-gray-400"}`}
            disabled={isLoading}
          />
          {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
        </div>

        <div>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Password"
            className={`p-2 border-b-2 text-sm w-full ${errors.password ? "border-red-500" : "border-gray-400"}`}
            disabled={isLoading}
          />
          {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
        </div>
      </div>

      <div className="flex flex-row justify-between items-center">
        <Button
          type="submit"
          text={isLoading ? "Logging in..." : "Login"}
          variant="primary"
          width="w-fit"
          disabled={isLoading}
        />
        <Link to="/reset-password" className="text-secondary2 p-2 hover:underline">
          Forgot Password?
        </Link>
      </div>

      <p className="font-light text-center">
        Don't have an account?{" "}
        <Link to="/register" className="font-normal text-blue-600 hover:underline">
          Sign Up
        </Link>
      </p>
    </form>
  );
}

export default LoginForm;