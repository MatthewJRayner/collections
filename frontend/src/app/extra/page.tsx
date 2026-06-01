"use client";

import React, { useEffect, useState } from "react";
import { Extra } from "@/types/extra";
import ExtraCard from "@/components/extra/ExtraCard";
import Link from "next/link";

export default function ExtraPage() {
  const [extra, setExtra] = useState<Extra[]>([]);
  const [loading, setLoading] = useState(true);
  const [openTheme, setOpenTheme] = useState<Record<string, boolean>>({});
  const [searchQuery, setSearchQuery] = useState("");

  const filteredExtra = extra.filter((e) => {
    const query = searchQuery.toLowerCase();
    return (
      e.brand?.toLowerCase().includes(query) ||
      e.model?.toLowerCase().includes(query) ||
      e.theme?.toLowerCase().includes(query)
    );
  });

  const fetchExtra = () => {
    setLoading(true);
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/extra/`)
      .then((response) => response.json())
      .then((data) => {
        setExtra(data);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchExtra();
  }, []);

  const deleteExtra = async (id: number) => {
    if (!confirm("Are you sure you want to delete this item")) return;

    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/extra/${id}/`, {
      method: "DELETE",
    });
    fetchExtra();
  };

  const groupByTheme = filteredExtra.reduce<Record<string, Extra[]>>(
    (acc, item) => {
      const theme = item.theme || "Unknown";
      if (!acc[theme]) acc[theme] = [];
      acc[theme].push(item);
      return acc;
    },
    {}
  );

  // Stats
  const totalOwned = extra.filter((e) => e.owned).length;
  const totalOwnedValue = extra
    .filter((e) => e.owned)
    .reduce((sum, e) => sum + Number(e.price || 0), 0);
  const totalValue = extra.reduce((sum, e) => sum + Number(e.price || 0), 0);
  const avgPrice =
    extra.length > 0 ? Number(totalValue / extra.length).toFixed(0) : 0;

  const openValue = Object.entries(groupByTheme)
    .filter(([theme]) => openTheme[theme])
    .reduce((sum, [_, items]) => sum + items.reduce((s, item) => s + Number(item.price || 0), 0), 0);

  return (
    <div className="p-4 sm:p-6 flex flex-col w-full min-h-screen">
      <div className="flex justify-center sm:justify-start items-center mb-4 sm:mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold">Extra Collections</h1>
      </div>

      <div className="flex flex-col-reverse md:flex-row md:space-x-4 w-full">
        <div className="flex flex-col w-full md:w-8/10">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 mb-6">
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="p-2 w-full sm:w-1/2 md:w-1/3 bg-neutral rounded shadow"
            />
            <div className="flex gap-2 mt-2 sm:mt-0">
              <Link
                href="/extra/new"
                className="bg-primary text-white px-2 py-1 hover:text-background hover:bg-neutral-mid hover:scale-105 transition rounded-md"
              >
                +
              </Link>
            </div>
          </div>

          <div>
            {loading ? (
              <p>Loading collection...</p>
            ) : filteredExtra.length === 0 ? (
              <p>No items found.</p>
            ) : (
              <div className="space-y-4">
                {Object.entries(groupByTheme).map(([theme, items]) => {
                  const themeTotal = items.reduce((sum, item) => sum + Number(item.price || 0), 0);
                  return (
                    <div key={theme} className="rounded">
                      <button
                        onClick={() =>
                          setOpenTheme((prev) => ({
                            ...prev,
                            [theme]: !prev[theme],
                          }))
                        }
                        className="w-full cursor-pointer flex justify-between py-3 items-center transition"
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className={`font-semibold transition ${
                              openTheme[theme] ? "text-primary" : ""
                            }`}
                          >
                            {theme}
                          </span>
                          <span className="text-xs bg-neutral-mid/10 text-neutral-mid px-2 py-0.5 rounded-full font-medium">
                            £{themeTotal.toLocaleString()}
                          </span>
                        </div>
                        <span
                          className={` transition duration-400 ${
                            openTheme[theme]
                              ? "text-primary transform rotate-180"
                              : ""
                          }`}
                        >
                          ▼
                        </span>
                      </button>
                      {openTheme[theme] && (
                        <ul className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                          {items.map((item) => (
                            <ExtraCard
                              key={item.id}
                              extra={item}
                              onDelete={deleteExtra}
                            />
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
        <div className="w-full md:w-2/10">
          <div className="bg-neutral shadow-lg h-fit rounded">
            <div className="pt-4 w-full flex justify-start pl-4">
              <span className="font-bold">Stats</span>
            </div>
            <div className="grid grid-cols-1 mb-6 mt-4 border-b-2 border-b-background/20">
              <div className="rounded flex space-x-2 items-center w-full justify-between px-4 py-2">
                <h3 className="text-sm font-source font-medium">Owned</h3>
                <p className="font-bold text-xl">{totalOwned}</p>
              </div>
              <div className="rounded flex space-x-2 items-center w-full justify-between px-4 py-2">
                <h3 className="text-sm font-source font-light">Owned Value</h3>
                <p
                  className={`font-bold flex items-center ${
                    totalOwnedValue > 5 ? "text-md" : "text-lg"
                  }`}
                >
                  {totalOwnedValue
                    ? `£${totalOwnedValue.toLocaleString()}`
                    : "£0"}
                </p>
              </div>
              <div className="rounded flex space-x-2 items-center w-full justify-between px-4 py-2">
                <h3 className="text-sm font-source font-light">Total Value</h3>
                <p
                  className={`font-bold flex items-center ${
                    totalValue > 5 ? "text-md" : "text-lg"
                  }`}
                >
                  {totalValue ? `£${totalValue.toLocaleString()}` : "£0"}
                </p>
              </div>
              <div className="rounded flex space-x-2 items-center w-full justify-between px-4 py-2 border-t border-neutral-mid/10">
                <h3 className="text-sm font-source font-light">Open Value</h3>
                <p className="font-bold text-lg text-primary">
                  £{openValue.toLocaleString()}
                </p>
              </div>
              <div className="rounded flex space-x-2 items-center w-full justify-between px-4 py-2">
                <h3 className="text-sm font-source font-light">
                  Average Price
                </h3>
                <p
                  className={`font-bold flex items-center ${
                    Number(avgPrice) > 5 ? "text-md" : "text-lg"
                  }`}
                >
                  {avgPrice ? `£${Number(avgPrice).toLocaleString()}` : "£0"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
