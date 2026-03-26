"use client";

import { useState, useEffect, useCallback } from "react";
import TopNav from "@/components/TopNav";
import Sidebar from "@/components/Sidebar";
import PostsGrid from "@/components/PostsGrid";
import ReportDetail from "@/components/ReportDetail";
import LiveDataView from "@/components/LiveDataView";
import SentimentChart from "@/components/SentimentChart";
import FocusGroupPanel from "@/components/FocusGroupPanel";
import type { AnalyzedPost, Report, FocusGroupResult } from "@/lib/types";

type Tab = "live" | "insights" | "posts" | "focus-group";

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("focus-group");
  const [posts, setPosts] = useState<AnalyzedPost[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [focusGroup, setFocusGroup] = useState<FocusGroupResult | null>(null);
  const [brand, setBrand] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isFocusLoading, setIsFocusLoading] = useState(false);

  const fetchPosts = useCallback(async () => {
    try {
      const res = await fetch("/api/posts");
      if (res.ok) {
        const data = await res.json();
        setPosts(data.posts ?? []);
      }
    } catch {}
  }, []);

  const fetchReports = useCallback(async () => {
    try {
      const res = await fetch("/api/reports");
      if (res.ok) {
        const data = await res.json();
        setReports(data.reports ?? []);
        if (data.reports?.length > 0) {
          if (!selectedReport) {
            setSelectedReport(data.reports[0]);
          }
          setBrand((prev) => prev || data.reports[0].brand || "");
        }
      }
    } catch {}
  }, [selectedReport]);

  const fetchFocusGroups = useCallback(async () => {
    try {
      const res = await fetch("/api/focus-group");
      if (res.ok) {
        const data = await res.json();
        if (data.focusGroups?.length > 0) {
          setFocusGroup(data.focusGroups[0]); // latest
          setBrand((prev) => prev || data.focusGroups[0].brand || "");
        }
      }
    } catch {}
  }, []);

  useEffect(() => {
    fetchPosts();
    fetchReports();
    fetchFocusGroups();
  }, [fetchPosts, fetchReports, fetchFocusGroups]);

  const handleScrape = async () => {
    setIsLoading(true);
    setActiveTab("live");
    try {
      const res = await fetch("/api/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ brand, platforms: ["twitter", "tiktok"] }),
      });
      if (res.ok) {
        const poll = setInterval(async () => {
          await fetchPosts();
          await fetchReports();
        }, 3000);
        setTimeout(() => {
          clearInterval(poll);
          setIsLoading(false);
        }, 120000);
      }
    } catch (err) {
      console.error("Scrape failed:", err);
      setIsLoading(false);
    }
  };

  const handleGenerateReport = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ brand }),
      });
      if (res.ok) {
        const data = await res.json();
        await fetchReports();
        setSelectedReport(data.report);
        setActiveTab("insights");
      }
    } catch (err) {
      console.error("Report generation failed:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRunFocusGroup = async (customIdea?: string) => {
    setIsFocusLoading(true);
    try {
      const res = await fetch("/api/focus-group", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ brand: customIdea || brand || "Aura Coin" }),
      });
      if (res.ok) {
        const data = await res.json();
        setFocusGroup(data.focusGroup);
      }
    } catch (err) {
      console.error("Focus group failed:", err);
    } finally {
      setIsFocusLoading(false);
    }
  };

  return (
    <div className="flex h-screen flex-col bg-surface-900 text-gray-100">
      <TopNav
        brand={brand}
        setBrand={setBrand}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onScrape={handleScrape}
        onGenerateReport={handleGenerateReport}
        isLoading={isLoading}
      />

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar — shown on insights tab */}
        {activeTab === "insights" && (
          <Sidebar
            reports={reports}
            selectedReport={selectedReport}
            onSelectReport={setSelectedReport}
          />
        )}

        {/* Main content */}
        <main className="flex-1 overflow-y-auto bg-surface-900 p-6">
          {activeTab === "live" && (
            <LiveDataView posts={posts} isLoading={isLoading} />
          )}

          {activeTab === "insights" && selectedReport && (
            <div className="space-y-6">
              <ReportDetail report={selectedReport} posts={posts} />
              {selectedReport.stats && (
                <SentimentChart stats={selectedReport.stats} />
              )}
            </div>
          )}

          {activeTab === "insights" && !selectedReport && (
            <div className="flex h-full items-center justify-center text-gray-500">
              <div className="text-center">
                <p className="text-lg">No reports yet</p>
                <p className="mt-2 text-sm">
                  Scrape some data first, then generate a report
                </p>
              </div>
            </div>
          )}

          {activeTab === "posts" && <PostsGrid posts={posts} />}

          {activeTab === "focus-group" && (
            <FocusGroupPanel
              focusGroup={focusGroup}
              isLoading={isFocusLoading}
              onRunFocusGroup={handleRunFocusGroup}
            />
          )}
        </main>
      </div>
    </div>
  );
}
