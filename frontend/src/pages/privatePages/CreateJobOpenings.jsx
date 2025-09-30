import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import axiosInstance from "@/utils/axiosInstance";
import { useNavigate } from "react-router";

function CreateJobOpenings() {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    skillsRequired: "",
    experienceLevel: "",
    location: "",
    isActive: true,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const handleChange = (field) => (e) => {
    const value = e?.target?.value ?? e;
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Fake delay to simulate request
      const response = await axiosInstance.post(
        "/recruter/create-job",
        formData
      );
      if (response) {
        console.log("Job created successfully:", response.data);
        navigate("/Dashboard/your-jobs");
      }

      // TODO: Replace with actual API call
      console.log("Submitting job data:", formData);

      // Reset
      setFormData({
        title: "",
        description: "",
        skillsRequired: "",
        experienceLevel: "",
        location: "",
        isActive: true,
      });
    } catch (err) {
      console.error("Error creating job:", err);
      setError("Failed to create job. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className=" mx-auto p-4 w-[100vw] h-[100vh] flex items-center justify-center">
      <Card className="w-1/2 shadow-lg">
        <CardHeader>
          <CardTitle>Create Job Opening</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Title</Label>
              <Input
                value={formData.title}
                onChange={handleChange("title")}
                placeholder="e.g. Frontend Developer"
                required
              />
            </div>

            <div>
              <Label>Description</Label>
              <Textarea
                value={formData.description}
                onChange={handleChange("description")}
                placeholder="Job responsibilities, expectations..."
                required
              />
            </div>

            <div>
              <Label>Skills Required</Label>
              <Input
                value={formData.skillsRequired}
                onChange={handleChange("skillsRequired")}
                placeholder="e.g. React, TypeScript, Tailwind"
                required
              />
            </div>

            <div>
              <Label>Experience Level</Label>
              <Select
                value={formData.experienceLevel}
                onValueChange={handleChange("experienceLevel")}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select experience level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Fresher">Fresher</SelectItem>
                  <SelectItem value="Junior">Junior</SelectItem>
                  <SelectItem value="Mid">Mid</SelectItem>
                  <SelectItem value="Senior">Senior</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Location</Label>
              <Input
                value={formData.location}
                onChange={handleChange("location")}
                placeholder="e.g. Remote or Bengaluru"
                required
              />
            </div>

            <div className="flex items-center justify-between">
              <Label>Is Active</Label>
              <Switch
                checked={formData.isActive}
                onCheckedChange={(val) =>
                  setFormData((prev) => ({ ...prev, isActive: val }))
                }
              />
            </div>

            {error && (
              <p className="text-sm text-red-500 font-medium">{error}</p>
            )}

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? "Creating..." : "Create Job"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default CreateJobOpenings;
