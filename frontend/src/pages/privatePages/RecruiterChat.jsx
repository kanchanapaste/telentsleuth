import axiosInstance from "@/utils/axiosInstance";
import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const RecruiterChat = () => {
  const [searchParams] = useSearchParams();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const id = searchParams.get("id");
  const applicantId = searchParams.get("applicantId");

  const sendMessage = async () => {
    if (!input.trim()) return;
    const newMsg = { from: "recruiter", text: input };
    setMessages((prev) => [...prev, newMsg]);
    setLoading(true);
    setInput("");

    try {
      const res = await axiosInstance.post("/recruter/chat", {
        id,
        applicantId,
        question: input,
      });
      const reply = res.data.reply;
      setMessages((prev) => [...prev, { from: "bot", text: reply }]);
    } catch (err) {
      console.error("Chat error:", err);
      setMessages((prev) => [
        ...prev,
        { from: "bot", text: "Error getting reply. Try again." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") sendMessage();
  };

  return (
    <div className="max-w-3xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Recruiter Chat</h1>

      <Card className="h-[70vh] overflow-hidden">
        <CardContent className="p-4 h-full">
          <ScrollArea className="h-full pr-2 space-y-4">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${
                  msg.from === "recruiter" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`rounded-xl px-4 py-2 max-w-md ${
                    msg.from === "recruiter"
                      ? "bg-blue-600 text-white"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <Skeleton className="h-10 w-24 rounded-xl" />
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>

      <div className="flex mt-4 gap-2">
        <Input
          type="text"
          placeholder="Ask something about the candidate..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1"
        />
        <Button onClick={sendMessage} disabled={loading}>
          Send
        </Button>
      </div>
    </div>
  );
};

export default RecruiterChat;
