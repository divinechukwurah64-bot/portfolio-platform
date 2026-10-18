'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Developer {
  id: number;
  username: string;
  email: string;
  bio: string;
}

export default function Home() {
  const [developers, setDevelopers] = useState<Developer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:5000/api/developers')
      .then(res => res.json())
      .then(data => {
        setDevelopers(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-12">
          <h1 className="text-4xl font-bold">Developer Portfolio Hub</h1>
          <div className="space-x-4">
            <Link href="/signup" className="bg-blue-600 px-6 py-2 rounded hover:bg-blue-700">
              Sign Up
            </Link>
            <Link href="/login" className="bg-gray-700 px-6 py-2 rounded hover:bg-gray-600">
              Login
            </Link>
          </div>
        </div>

        {loading ? (
          <p>Loading developers...</p>
        ) : developers.length === 0 ? (
          <p className="text-gray-400">No developers yet. Be the first!</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {developers.map(dev => (
              <Link key={dev.id} href={`/developer/${dev.id}`}>
                <div className="bg-gray-800 p-6 rounded-lg cursor-pointer hover:bg-gray-700 transition">
                  <h2 className="text-xl font-bold mb-2">{dev.username}</h2>
                  <p className="text-gray-400 mb-4">{dev.email}</p>
                  <p className="text-gray-300">{dev.bio || 'No bio yet'}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
