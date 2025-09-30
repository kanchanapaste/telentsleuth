import React from "react";
import {
  Card,
  CardHeader,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Pencil } from "lucide-react";
import { useSelector } from "react-redux";

function ProfilePage() {
  const { authdata } = useSelector((state) => state.auth);
  console.log(authdata);
  return (
    <div className="flex justify-center items-center min-h-screen ">
      <Card className="w-[350px] shadow-lg rounded-2xl p-4 ">
        <CardHeader className="flex flex-col items-center">
          <Avatar className="w-24 h-24 border-2 ">
            <AvatarImage
              src="https://via.placeholder.com/150"
              alt="Profile Picture"
            />
            <AvatarFallback>{authdata.name}</AvatarFallback>
          </Avatar>
          <h2 className="text-xl font-semibold mt-4">
            {authdata?.name || "xyz"}
          </h2>
          <p className="text-gray-500 text-sm">
            {authdata?.email || "xyz@abc.com"}
          </p>
        </CardHeader>

        <CardContent className="text-center">
          <p className="text-gray-700">
            add the feuture role if whant | Tech Enthusiast
          </p>
        </CardContent>

        <CardFooter className="flex justify-center">
          <Button variant="outline" className="flex items-center gap-2">
            <Pencil size={16} /> Edit Profile
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

export default ProfilePage;
