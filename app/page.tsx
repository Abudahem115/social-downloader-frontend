"use client";

import { useState } from "react";

interface PreviewData {
  title: string;
  thumbnail: string;
  duration: number;
  streams: { url: string; quality: string }[];
}

export default function Home() {
  const [url, setUrl] = useState<string>("");
  const [preview, setPreview] = useState<PreviewData | null>(null);
  const [quality, setQuality] = useState<string>("720");
  const [loadingInfo, setLoadingInfo] = useState(false);
  const [loadingDownload, setLoadingDownload] = useState(false);
  const [done, setDone] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  const backendBaseUrl ="https://social-downloader-backend.onrender.com";

  // Fetch video details
  const fetchInfo = async () => {
    if (!url) return alert("أدخل رابط الفيديو أولاً");

    setLoadingInfo(true);
    setPreview(null);

    try {
      const res = await fetch(
        `${backendBaseUrl}/info?url=${encodeURIComponent(url)}`
      );

      const data = await res.json();

      if (!data.title) {
        alert("تعذر جلب التفاصيل.");
        return;
      }

      setPreview(data);

      if (data.streams?.length > 0) {
        setQuality(data.streams[0].quality.replace("p", ""));
      }
    } catch (error) {
      console.error(error);
      alert("حدث خطأ أثناء جلب التفاصيل.");
    }

    setLoadingInfo(false);
  };

  // Download button
  const handleDownload = async () => {
    if (!url) return alert("ضع الرابط أولاً");

    setLoadingDownload(true);

    try {
      const res = await fetch(
        `${backendBaseUrl}/download?url=${encodeURIComponent(
          url
        )}&quality=${quality}`
      );

      const data = await res.json();

      if (!data.url) {
        alert("تعذر الحصول على رابط التحميل.");
        return;
      }

      // فتح رابط التحميل
      window.open(data.url, "_blank");

      // إشعار نجاح
      setDone(true);
      setTimeout(() => setDone(false), 2000);
    } catch (error) {
      console.error(error);
      alert("حصل خطأ أثناء التحميل.");
    }

    setLoadingDownload(false);
  };

  return (
    <main
      className={`min-h-screen flex items-center justify-center p-6 ${
        theme === "dark" ? "bg-slate-900 text-white" : "bg-slate-100 text-black"
      }`}
    >
      {/* Success Notification */}
      {done && (
        <div
          className={`fixed inset-0 bg-black/40 flex items-center justify-center z-50`}
        >
          <div
            className={`px-6 py-4 rounded-2xl shadow-2xl text-center ${
              theme === "dark" ? "bg-slate-800 text-white" : "bg-white text-black"
            }`}
          >
            <h3 className="text-xl font-semibold mb-1">✔️ تم التحميل بنجاح</h3>
            <p className="text-sm opacity-80">استمتع بالمشاهدة 🎬</p>
          </div>
        </div>
      )}

      <div
        className={`w-full max-w-xl rounded-3xl shadow-xl p-7 ${
          theme === "dark" ? "bg-slate-800" : "bg-white"
        }`}
      >
        {/* Header */}
        <div className="flex justify-between mb-6">
          <h1 className="text-2xl font-bold">Social Downloader</h1>

          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="text-xl"
          >
            {theme === "dark" ? "☀️" : "🌙"}
          </button>
        </div>

        {/* Input */}
        <input
          type="text"
          placeholder="ضع رابط الفيديو هنا..."
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className={`w-full p-3 rounded-xl mb-4 border ${
            theme === "dark"
              ? "bg-slate-700 border-slate-600 text-white"
              : "bg-slate-100 border-slate-300"
          }`}
        />

        <button
          onClick={fetchInfo}
          disabled={loadingInfo}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-xl font-semibold"
        >
          {loadingInfo ? "جاري جلب التفاصيل..." : "عرض التفاصيل 🎬"}
        </button>

        {/* Preview */}
        {preview && (
          <div className="mt-6">
            <img
              src={preview.thumbnail}
              alt=""
              className="w-full rounded-xl mb-3"
            />

            <h2 className="text-lg font-semibold">{preview.title}</h2>

            <p className="text-sm opacity-70 mb-3">
              المدة: {Math.floor(preview.duration / 60)} دقيقة
            </p>

            <h3 className="text-sm font-semibold mb-2">الجودات المتاحة:</h3>

            <div className="flex flex-wrap gap-2">
              {preview.streams.map((s, i) => (
                <button
                  key={i}
                  onClick={() =>
                    setQuality(s.quality.replace("p", "").replace("P", ""))
                  }
                  className={`px-3 py-1.5 rounded-full text-sm border ${
                    quality === s.quality.replace("p", "")
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-slate-200 text-black"
                  }`}
                >
                  {s.quality}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Download */}
        <button
          onClick={handleDownload}
          disabled={loadingDownload}
          className="mt-6 w-full bg-green-600 hover:bg-green-700 text-white p-4 rounded-xl font-bold"
        >
          {loadingDownload ? "جاري التحميل..." : "تحميل ⬇️"}
        </button>
      </div>
    </main>
  );
}
