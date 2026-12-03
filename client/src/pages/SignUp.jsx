import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import { BACKEND_URL } from "../constants";
import { useCC } from "../context/Context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const SignUp = () => {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [OTP, setOTP] = useState("");
  const [userOTP, setUserOTP] = useState("");
  const [emailVerify, setEmailVerify] = useState(false);
  const [OTPLoading, setOTPLoading] = useState(false);

  const { checkAuth, auth } = useCC();
  const navigate = useNavigate();

  useEffect(() => {
    if (auth === null) {
      checkAuth();
    }
  }, [auth]);

  useEffect(() => {
    if (auth === true) {
      navigate("/");
    }
  }, [auth]);

  const getOTP = async (email) => {
    try {
      setOTPLoading(true);
      const res = await axios.get(BACKEND_URL + "/authentication/verifyEmail", {
        params: { email },
      });
      setOTPLoading(false);
      toast.success("OTP sent to your email id");
      setOTP(res.data.OTP);
    } catch (error) {
      setOTPLoading(false);
      toast.error(error.response?.data?.message || error.message || "Failed to send OTP");
    }
  };

  const verifyOTP = () => {
    if (userOTP == OTP) {
      setEmailVerify(true);
      toast.success("OTP is verified!");
    } else {
      toast.error("OTP is incorrect!");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password || !username) {
      toast.error("All fields are required!");
      return;
    }
    try {
      const res = await axios.post(BACKEND_URL + "/authentication/signup", {
        username,
        email,
        password,
      });
      if (res.status == 200) toast.success("User registered!");
      navigate("/signin");
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || "Failed to register user");
    }
  };

  if (auth === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-app-bg text-text-muted">
        Loading...
      </div>
    );
  }

  const inputBase = `h-10 rounded-lg border-border-color bg-input-bg text-text-base
    focus-visible:bg-surface focus-visible:border-primary focus-visible:ring-primary-subtle`;

  return (
    <div className="min-h-screen flex items-center justify-center bg-app-bg p-6">
      <Card className="w-full max-w-sm rounded-2xl border-border-color bg-surface shadow-sm p-4">
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <CardHeader className="pb-0">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white font-medium text-lg mb-3 shadow-xs">
              Z
            </div>
            <CardTitle className="text-2xl font-semibold text-text-base">
              Create account
            </CardTitle>
            <CardDescription className="text-sm text-text-muted">
              Join Zynk — it only takes a minute
            </CardDescription>
          </CardHeader>

          <CardContent className="flex flex-col gap-4">
            {/* Email */}
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs font-medium text-text-muted">Email</Label>
              <div className="flex gap-2">
                <Input
                  type="email"
                  placeholder="you@example.com"
                  disabled={emailVerify}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`${inputBase} flex-1`}
                />
                {!OTP && !emailVerify && (
                  OTPLoading ? (
                    <div className="w-9 h-9 border-2 border-primary-subtle border-t-primary rounded-full animate-spin self-center" />
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => getOTP(email)}
                      disabled={!email}
                      className="h-10 px-3 text-sm font-medium text-primary border-primary-subtle hover:bg-primary-light hover:text-primary cursor-pointer"
                    >
                      Get OTP
                    </Button>
                  )
                )}
              </div>

              {OTP && !emailVerify && (
                <div className="flex gap-2 mt-1">
                  <Input
                    type="text"
                    placeholder="Enter OTP"
                    onChange={(e) => setUserOTP(e.target.value)}
                    className={`${inputBase} w-28 h-9`}
                  />
                  <Button
                    type="button"
                    onClick={verifyOTP}
                    className="h-9 px-3 text-sm font-medium text-white bg-primary hover:bg-primary-hover cursor-pointer"
                  >
                    Verify
                  </Button>
                </div>
              )}

              {emailVerify && (
                <p className="text-xs text-green-600 font-medium flex items-center gap-1.5 mt-1">
                  <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
                  Email verified
                </p>
              )}
            </div>

            {/* Username */}
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs font-medium text-text-muted">Username</Label>
              <Input
                type="text"
                placeholder="yourname"
                disabled={!emailVerify}
                onChange={(e) => setUsername(e.target.value)}
                className={inputBase}
              />
            </div>

            {/* Password */}
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs font-medium text-text-muted">Password</Label>
              <Input
                type="password"
                placeholder="••••••••"
                disabled={!emailVerify}
                onChange={(e) => setPassword(e.target.value)}
                className={inputBase}
              />
            </div>

            {/* Confirm Password */}
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs font-medium text-text-muted">Confirm password</Label>
              <Input
                type="password"
                placeholder="••••••••"
                disabled={!emailVerify}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={inputBase}
              />
            </div>

            <Button
              type="submit"
              className="mt-1 h-10 w-full bg-primary hover:bg-primary-hover active:scale-[0.98] text-white text-sm font-medium rounded-lg shadow-xs cursor-pointer"
            >
              Sign up
            </Button>
          </CardContent>

          <CardFooter className="justify-center pt-0">
            <p className="text-center text-sm text-text-dim">
              Already have an account?{" "}
              <Link to="/signin" className="text-primary font-medium hover:underline">
                Sign in
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
};
