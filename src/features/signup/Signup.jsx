/* eslint-disable no-unused-vars */
import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useRegisterMutation } from "../../redux/endpoints/authApi";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import { ROLES } from "../community/constants";
import buttonBG from "../../assets/images/Buttonbordersecoundary.png";
import loginBorder from "../../assets/images/signup page border.svg";
import logo from "../../assets/images/MainLogo.png";
import { motion } from "framer-motion";
import { User, Mail, Lock, UserPlus, Eye, EyeOff, AlertCircle, ArrowRight } from "lucide-react";

const Signup = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [register, { isLoading }] = useRegisterMutation();
  const previousData = location.state?.registrationData;
  const [formData, setFormData] = useState({
    name: previousData?.name || "",
    email: previousData?.email || "",
    password: previousData?.password || "",
    confirmPassword: previousData?.password_confirmation || "",
    role: previousData?.role ? previousData.role.toLowerCase() : ROLES.STUDENT,
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    } else if (formData.name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters";
    }
    
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }
    
    if (!formData.password.trim()) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
      newErrors.password = "Password must contain uppercase, lowercase, and number";
    }
    
    if (!formData.confirmPassword.trim()) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }
    
    return newErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ""
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const formattedRole =
      formData.role.charAt(0).toUpperCase() + formData.role.slice(1);

    if (formData.role === ROLES.TEACHER) {
      navigate("/signup/teacher-verification", {
        state: {
          registrationData: {
            name: formData.name,
            email: formData.email,
            password: formData.password,
            password_confirmation: formData.confirmPassword,
            role: formattedRole,
          },
        },
      });
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const payload = new FormData();
      payload.append("name", formData.name);
      payload.append("email", formData.email);
      payload.append("password", formData.password);
      payload.append("password_confirmation", formData.confirmPassword);
      payload.append("role", formattedRole);

      await register(payload).unwrap();
      
      console.log("Registration successful - First time user");
      // Set flag for first-time login to trigger tutorial
      localStorage.setItem("shouldStartTutorial", "true");
      navigate("/login");
      
    } catch (error) {
      console.error("Registration error:", error);
      const fieldErrors = error?.data?.errors;
      let msg = error?.data?.message || "Registration failed. Please try again.";
      if (fieldErrors && typeof fieldErrors === "object") {
        const firstKey = Object.keys(fieldErrors)[0];
        const firstMsg = Array.isArray(fieldErrors[firstKey])
          ? fieldErrors[firstKey][0]
          : fieldErrors[firstKey];
        if (firstMsg) msg = firstMsg;
      }
      setErrors({ submit: msg });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: "easeOut"
      }
    }
  };

  const formVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { x: -20, opacity: 0 },
    visible: {
      x: 0,
      opacity: 1,
      transition: {
        duration: 0.4,
        ease: "easeOut"
      }
    }
  };

  const floatingAnimation = {
    y: [0, -5, 0],
    transition: {
      duration: 3,
      repeat: Infinity,
      ease: "easeInOut"
    }
  };

  return (
    <div className="min-h-[calc(100vh-81px)] flex items-center justify-center p-4 py-12">
      <motion.div
        className="max-w-[500px] w-full overflow-visible"
        initial="hidden"
        animate="visible"
        variants={containerVariants}
      >
        {/* Decorative background elements */}
        <div className="absolute inset-0 overflow-hidden -z-10">
          <motion.div
            className="absolute top-1/4 right-1/4 w-64 h-64 rounded-full bg-yellow-500/10 blur-3xl"
            animate={floatingAnimation}
          />
          <motion.div
            className="absolute bottom-1/4 left-1/4 w-80 h-80 rounded-full bg-amber-500/10 blur-3xl"
            animate={{ ...floatingAnimation, transition: { ...floatingAnimation.transition, delay: 1 } }}
          />
        </div>

        <motion.div
          className="rounded-lg p-8 relative"
          variants={formVariants}
        >
          {/* Border Image as overlay */}
          <div 
            className="absolute pointer-events-none"
            style={{
              top: '-10%',
              left: '-10%',
              right: '-10%',
              bottom: '-10%',
              backgroundImage: `url(${loginBorder})`,
              backgroundSize: '95% 95%',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
            }}
          />
          
          {/* Content with higher z-index */}
          <div className="relative z-10">
            {/* Header with animation */}
            <motion.div className="text-center mb-8" variants={itemVariants}>
              <motion.div
                className="inline-block mb-4"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                <img src={logo} alt="Logo" className="h-16 w-auto mx-auto" />
              </motion.div>
            
            <h1 className="text-center text-white text-3xl font-normal font-Merriweather leading-[60px] mb-2">
              Sign up
            </h1>
          </motion.div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <motion.div variants={itemVariants}>
              <label htmlFor="signup-role" className="block mb-2 text-white font-Merriweather">
                Account role
              </label>
              <select
                id="signup-role"
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="w-full font-merriweather font-normal text-[16px] leading-[24px]',
          'text-[#AAAAAA] placeholder:text-[#AAAAAA] text-[#AAAAAA] placeholder:text-[#AAAAAA] px-[30px] py-[10px] border border-[#B49267] bg-[#B49267]/30   focus:outline-none focus:ring-2 focus:ring-[#D4A76A]"
              >
                <option className="text-black" value={ROLES.STUDENT}>Student</option>
                <option className="text-black" value={ROLES.TEACHER}>Teacher</option>
                <option className="text-black" value={ROLES.LINGUIST}>Linguist</option>
                <option className="text-black" value={ROLES.ARTIST}>Artist</option>
              </select>
            </motion.div>
            {/* Name Input */}
            <motion.div variants={itemVariants}>
              
              <Input
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                icon={<User className="text-[#B28769]/50" size={20} />}
                error={errors.name}
              />
              {errors.name && (
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="text-red-400 text-sm mt-2 flex items-center gap-1"
                >
                  <AlertCircle size={14} />
                  {errors.name}
                </motion.p>
              )}
            </motion.div>

            {/* Email Input */}
            <motion.div variants={itemVariants}>
              
              <Input
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                type="email"
                icon={<Mail className="text-[#B28769]/50" size={20} />}
                error={errors.email}
              />
              {errors.email && (
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="text-red-400 text-sm mt-2 flex items-center gap-1"
                >
                  <AlertCircle size={14} />
                  {errors.email}
                </motion.p>
              )}
            </motion.div>

            {/* Password Input */}
            <motion.div variants={itemVariants}>
             
              <div className="relative">
                <Input
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Create a strong password"
                  type={showPassword ? "text" : "password"}
                  icon={<Lock className="text-[#B28769]/50" size={20} />}
                  error={errors.password}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-[#B28769] hover:text-[#D4A76A] transition-colors"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              {errors.password && (
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="text-red-400 text-sm mt-2 flex items-center gap-1"
                >
                  <AlertCircle size={14} />
                  {errors.password}
                </motion.p>
              )}
              <p className="text-white/50 text-xs mt-2 font-Merriweather">
                Must be at least 8 characters with uppercase, lowercase, and numbers
              </p>
            </motion.div>

            {/* Confirm Password Input */}
            <motion.div variants={itemVariants}>
              
              <div className="relative">
                <Input
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm your password"
                  type={showConfirmPassword ? "text" : "password"}
                  icon={<Lock className="text-[#B28769]/50" size={20} />}
                  error={errors.confirmPassword}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-[#B28769] hover:text-[#D4A76A] transition-colors"
                >
                  {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              {errors.confirmPassword && (
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="text-red-400 text-sm mt-2 flex items-center gap-1"
                >
                  <AlertCircle size={14} />
                  {errors.confirmPassword}
                </motion.p>
              )}
            </motion.div>

            {/* Terms and Conditions */}
            <motion.div 
              className="flex items-start gap-2"
              variants={itemVariants}
            >
              <input
                type="checkbox"
                id="terms"
                className="mt-1 w-4 h-4 text-[#B28769] bg-transparent border-[#B28769] rounded focus:ring-[#B28769]"
                required
              />
              <label htmlFor="terms" className="text-white/70 text-sm font-Merriweather">
                I agree to the{" "}
                <Link to="/terms" className="text-[#D4A76A] hover:text-yellow-300 underline">
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link to="/privacy" className="text-[#D4A76A] hover:text-yellow-300 underline">
                  Privacy Policy
                </Link>
              </label>
            </motion.div>

            {/* Submit Error */}
            {errors.submit && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 bg-red-400/10 border border-red-400/30 rounded"
              >
                <p className="text-red-400 text-sm flex items-center gap-2">
                  <AlertCircle size={16} />
                  {errors.submit}
                </p>
              </motion.div>
            )}

            {/* Submit Button */}
            <motion.div
              variants={itemVariants}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Button
                type="submit"
                className="py-5 text-center justify-center text-orange-100 text-base font-normal font-Merriweather leading-5 w-full flex items-center justify-center gap-2 group"
                style={{ backgroundImage: `url(${buttonBG})` }}
                disabled={isLoading || isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <motion.div
                      className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    />
                    Creating Account...
                  </>
                ) : formData.role === ROLES.TEACHER ? (
                  <>
                    Continue to Document Upload
                    <ArrowRight size={18} />
                  </>
                ) : (
                  <>
                    <motion.span
                      whileHover={{ rotate: 90 }}
                      transition={{ duration: 0.3 }}
                    >
                      <UserPlus size={18} />
                    </motion.span>
                    Create Guild Account
                  </>
                )}
              </Button>
            </motion.div>

            {/* Divider */}
            <motion.div 
              className="flex items-center my-6"
              variants={itemVariants}
            >
              <div className="flex-1 h-px bg-[#B28769]/30"></div>
              <div className="flex-1 h-px bg-[#B28769]/30"></div>
            </motion.div>
          </form>

          {/* Login Link */}
          <motion.p 
            className="text-center text-white/70 text-base font-Merriweather leading-5 mt-8"
            variants={itemVariants}
          >
            Already have an account?{" "}
            <Link 
              to="/login" 
              className="text-[#D4A76A] hover:text-yellow-300 font-bold underline transition-colors group"
            >
              <motion.span
                whileHover={{ x: -3 }}
                transition={{ duration: 0.2 }}
                className="inline-flex items-center gap-1"
              >
                <span className="group-hover:-translate-x-1 transition-transform">←</span> Sign In
              </motion.span>
            </Link>
          </motion.p>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Signup;