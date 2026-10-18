'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface Project {
  id: number;
  title: string;
  description: string;
  tech_stack: string;
  github_url: string;
}

export default function Dashboard() {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    tech_stack: '',
    github_url: '',
  });
  const [userId, setUserId] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    const id = localStorage.getItem('userId');

    if (!token || !id) {
      router.push('/login');
      return;
    }

    setUserId(id);
    fetchProjects(id);
  }, [router]);

  const fetchProjects = async (userId: string) => {
    try {
      const res = await fetch(`http://localhost:5000/api/projects`);
      const data = await res.json();
      setProjects(data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const handleChange = (e: any) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();

    try {
      const res = await fetch('http://localhost:5000/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: userId,
          ...formData,
        }),
      });

      if (res.ok) {
        const newProject = await res.json();
        setProjects([...projects, newProject]);
        setFormData({ title: '', description: '', tech_stack: '', github_url: '' });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    router.push('/');
  };

  if (loading) return <p className="text-white">Loading...</p>;

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-12">
          <h1 className="text-4xl font-bold">My Dashboard</h1>
          <button
            onClick={handleLogout}
            className="bg-red-600 px-6 py-2 rounded hover:bg-red-700"
          >
            Logout
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          <div className="bg-gray-800 p-6 rounded-lg">
            <h2 className="text-2xl font-bold mb-6">Add New Project</h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block mb-2">Project Title</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className="w-full bg-gray-700 p-3 rounded text-white"
                  required
                />
              </div>

              <div className="mb-4">
                <label className="block mb-2">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  className="w-full bg-gray-700 p-3 rounded text-white"
                  rows={4}
                />
              </div>

              <div className="mb-4">
                <label className="block mb-2">Tech Stack (comma separated)</label>
                <input
                  type="text"
                  name="tech_stack"
                  value={formData.tech_stack}
                  onChange={handleChange}
                  className="w-full bg-gray-700 p-3 rounded text-white"
                  placeholder="React, Node.js, PostgreSQL"
                />
              </div>

              <div className="mb-6">
                <label className="block mb-2">GitHub URL</label>
                <input
                  type="url"
                  name="github_url"
                  value={formData.github_url}
                  onChange={handleChange}
                  className="w-full bg-gray-700 p-3 rounded text-white"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 p-3 rounded hover:bg-blue-700"
              >
                Add Project
              </button>
            </form>
          </div>

          <div className="bg-gray-800 p-6 rounded-lg">
            <h2 className="text-2xl font-bold mb-6">My Projects ({projects.length})</h2>
            <div className="space-y-4">
              {projects.length === 0 ? (
                <p className="text-gray-400">No projects yet. Add one to get started!</p>
              ) : (
                projects.map(project => (
                  <div key={project.id} className="bg-gray-700 p-4 rounded">
                    <h3 className="font-bold mb-2">{project.title}</h3>
                    <p className="text-sm text-gray-300 mb-2">{project.description}</p>
                    <p className="text-xs text-blue-400 mb-2">{project.tech_stack}</p>
                    {project.github_url && (
                      <a href={project.github_url} target="_blank" className="text-xs text-blue-400 hover:underline">
                        View on GitHub
                      </a>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <Link href="/" className="text-blue-400 hover:underline">
          Back to Home
        </Link>
      </div>
    </div>
  );
}
