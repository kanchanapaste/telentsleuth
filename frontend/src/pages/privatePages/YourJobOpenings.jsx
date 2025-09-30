import React, { useEffect, useState } from "react";
import axiosInstance from "@/utils/axiosInstance";
import {
  Briefcase,
  MapPin,
  BadgeCheck,
  Eye,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigate } from "react-router";

function YourJobOpenings() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  useEffect(() => {
    const fetchdata = async () => {
      try {
        const response = await axiosInstance.get("/recruter/your-jobs");
        console.log(response.data);
        setJobs(response.data.data || []);
      } catch (error) {
        console.error("Error fetching job data:", error);
        setError("Failed to load job openings.");
      } finally {
        setLoading(false);
      }
    };
    fetchdata();
  }, []);

  return (
    <div className="p-6">
      <div className="mb-6 text-3xl font-semibold text-gray-400 flex items-center gap-2">
        Your Job Openings
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-[200px] w-full rounded-xl" />
          ))}
        </div>
      ) : error ? (
        <div className="flex items-center justify-center h-64 text-red-500">
          <AlertCircle className="mr-2" /> {error}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {jobs.map((job, index) => (
            <Card key={index} className="hover:shadow-xl transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl">
                  <Briefcase className="w-5 h-5 text-primary" />
                  {job.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm space-y-2">
                <p className="line-clamp-3 text-muted-foreground">
                  {job.description}
                </p>
                <p className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  {job.location}
                </p>
                <p className="flex items-center gap-2">
                  <BadgeCheck className="w-4 h-4 text-muted-foreground" />
                  {job.experienceLevel} Level
                </p>
                <div className="mt-3">
                  <Button
                    variant="outline"
                    className="w-full flex gap-2"
                    onClick={() =>
                      navigate(`/dashboard/application-view-rec/${job._id}`)
                    }
                  >
                    <Eye className="w-4 h-4" /> View Details
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default YourJobOpenings;
