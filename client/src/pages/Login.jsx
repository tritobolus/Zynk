import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import { useCC } from "../context/Context";
import { BACKEND_URL } from "../constants";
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

export const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { checkAuth, getUsers, auth } = useCC();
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return toast.error("All fields are required.");
    try {
      const res = await axios.post(
        BACKEND_URL + "/authentication/signin",
        { email, password },
        { withCredentials: true }
      );
      await checkAuth();
      await getUsers();
      if (res.status === 200) navigate("/");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Sign in failed.");
    }
  };

  if (auth === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-app-bg text-text-muted">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-app-bg p-6">
      <Card className="w-full max-w-sm rounded-2xl border-border-color bg-surface shadow-sm p-4">
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <CardHeader className="pb-0">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white font-medium text-lg mb-3 shadow-xs">
              Z
            </div>
            <CardTitle className="text-2xl font-semibold text-text-base">
              Welcome back
            </CardTitle>
            <CardDescription className="text-sm text-text-muted">
              Sign in to your Zynk space
            </CardDescription>
          </CardHeader>

          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="email"
                className="text-xs font-medium text-text-muted uppercase tracking-wide"
              >
                Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                onChange={(e) => setEmail(e.target.value)}
                className="h-10 rounded-lg border-border-color bg-input-bg text-text-base focus-visible:bg-surface focus-visible:border-primary focus-visible:ring-primary-subtle"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="password"
                className="text-xs font-medium text-text-muted uppercase tracking-wide"
              >
                Password
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                onChange={(e) => setPassword(e.target.value)}
                className="h-10 rounded-lg border-border-color bg-input-bg text-text-base focus-visible:bg-surface focus-visible:border-primary focus-visible:ring-primary-subtle"
              />
            </div>

            <Button
              type="submit"
              className="mt-1 h-10 w-full bg-primary hover:bg-primary-hover active:scale-[0.98] text-white text-sm font-medium rounded-lg shadow-xs cursor-pointer"
            >
              Sign in
            </Button>
          </CardContent>

          <CardFooter className="justify-center pt-0">
            <p className="text-center text-sm text-text-dim">
              No account?{" "}
              <Link to="/signup" className="text-primary font-medium hover:underline">
                Sign up
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
};
