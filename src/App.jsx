import React, { useEffect, useMemo, useState } from "react";
import "./styles.css";
import jobsData from "./jobsData";
import JobCard from "./JobCard";
import JobModal from "./JobModal";

const regions = [
  "All Regions",
  "North America",
  "Europe",
  "Asia",
  "Middle East",
  "Remote",
];

const categories = ["All", "Gaming", "Architecture"];
const sources = [
  "All Sources",
  "LinkedIn",
  "Company Website",
  "Indeed",
  "Archinect",
];
const sortOptions = ["Newest", "Oldest", "A-Z", "Source"];
const JOBS_PER_PAGE = 6;

export default function App() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [region, setRegion] = useState("All Regions");
  const [source, setSource] = useState("All Sources");
  const [sortBy, setSortBy] = useState("Newest");

  const [selectedJob, setSelectedJob] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [compareJobs, setCompareJobs] = useState([]);

  const [savedJobs, setSavedJobs] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("savedJobsClean")) || [];
    } catch {
      return [];
    }
  });

  const [recentSearches, setRecentSearches] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("recentSearchesClean")) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    setTimeout(() => {
      setJobs(jobsData);
      setLoading(false);
    }, 600);
  }, []);

  useEffect(() => {
    localStorage.setItem("savedJobsClean", JSON.stringify(savedJobs));
  }, [savedJobs]);

  useEffect(() => {
    localStorage.setItem("recentSearchesClean", JSON.stringify(recentSearches));
  }, [recentSearches]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, category, region, source, sortBy]);

  const filteredJobs = useMemo(() => {
    const result = jobs.filter((job) => {
      const s = search.toLowerCase();

      return (
        (!s ||
          job.title.toLowerCase().includes(s) ||
          job.company.toLowerCase().includes(s) ||
          job.location.toLowerCase().includes(s)) &&
        (category === "All" || job.category === category) &&
        (region === "All Regions" || job.region === region) &&
        (source === "All Sources" || job.source === source)
      );
    });

    if (sortBy === "Newest") result.sort((a, b) => a.postedDays - b.postedDays);
    if (sortBy === "Oldest") result.sort((a, b) => b.postedDays - a.postedDays);
    if (sortBy === "A-Z") result.sort((a, b) => a.title.localeCompare(b.title));

    return result;
  }, [jobs, search, category, region, source, sortBy]);

  const totalPages = Math.ceil(filteredJobs.length / JOBS_PER_PAGE);
  const paginatedJobs = filteredJobs.slice(
    (currentPage - 1) * JOBS_PER_PAGE,
    currentPage * JOBS_PER_PAGE
  );

  const isSaved = (id) => savedJobs.some((j) => j.id === id);

  const toggleSaveJob = (job) => {
    if (isSaved(job.id)) {
      setSavedJobs(savedJobs.filter((j) => j.id !== job.id));
    } else {
      setSavedJobs([job, ...savedJobs]);
    }
  };

  const openJobDetails = (job) => setSelectedJob(job);
  const closeJobDetails = () => setSelectedJob(null);

  const toggleCompareJob = (job) => {
    if (compareJobs.find((j) => j.id === job.id)) {
      setCompareJobs(compareJobs.filter((j) => j.id !== job.id));
    } else if (compareJobs.length < 2) {
      setCompareJobs([...compareJobs, job]);
    }
  };

  const clearComparison = () => setCompareJobs([]);

  const handleSearch = () => {
    if (!search.trim()) return;
    setRecentSearches([search, ...recentSearches.slice(0, 4)]);
  };

  if (loading) {
    return <div className="panel loading-state">Loading jobs...</div>;
  }

  return (
    <div className="app-shell">
      <h1>🌍 Job Aggregation Platform</h1>

      {/* SEARCH */}
      <div className="panel">
        <div className="search-row">
          <input
            placeholder="Search jobs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button className="primary-btn" onClick={handleSearch}>
            Search
          </button>
        </div>

        {/* FILTERS */}
        <div className="controls-grid">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>

          <select value={region} onChange={(e) => setRegion(e.target.value)}>
            {regions.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>

          <select value={source} onChange={(e) => setSource(e.target.value)}>
            {sources.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>

          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            {sortOptions.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      {/* COMPARE */}
      {compareJobs.length > 0 && (
        <div className="panel">
          <h3>Compare Jobs</h3>
          <button onClick={clearComparison}>Clear</button>
        </div>
      )}

      {/* JOB LIST */}
      <div className="jobs-grid">
        {paginatedJobs.map((job) => (
          <JobCard
            key={job.id}
            job={job}
            isSaved={isSaved(job.id)}
            isCompared={compareJobs.some((j) => j.id === job.id)}
            canCompareMore={compareJobs.length < 2}
            onToggleSave={toggleSaveJob}
            onOpenDetails={openJobDetails}
            onToggleCompare={toggleCompareJob}
          />
        ))}
      </div>

      {/* PAGINATION */}
      <div className="pagination-bar">
        <button
          onClick={() => setCurrentPage((p) => p - 1)}
          disabled={currentPage === 1}
        >
          Prev
        </button>
        <span>
          {currentPage} / {totalPages}
        </span>
        <button
          onClick={() => setCurrentPage((p) => p + 1)}
          disabled={currentPage === totalPages}
        >
          Next
        </button>
      </div>

      {/* SAVED JOBS */}
      <div className="panel">
        <h3>Saved Jobs</h3>
        {savedJobs.map((job) => (
          <div key={job.id}>{job.title}</div>
        ))}
      </div>

      <JobModal
        selectedJob={selectedJob}
        isSaved={selectedJob && isSaved(selectedJob.id)}
        onClose={closeJobDetails}
        onToggleSave={toggleSaveJob}
        onApplyClick={() => {}}
        showLeaveNotice={false}
      />
    </div>
  );
}
