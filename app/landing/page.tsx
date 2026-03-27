'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { clientStorage } from '@/lib/clientStorage'

export default function Landing() {
  const [projects, setProjects] = useState<any[]>([])

  useEffect(() => {
    let active = true

    const loadProjects = () => {
      clientStorage.getProjects()
        .then(data => {
          if (!active) return
          setProjects((Array.isArray(data) ? data : []).slice(0, 6))
        })
        .catch(error => {
          console.error('Failed to fetch projects:', error)
        })
    }

    loadProjects()
    const interval = setInterval(loadProjects, 5000)

    return () => {
      active = false
      clearInterval(interval)
    }
  }, [])

  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 glass">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex justify-between items-center">
          <motion.h1 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-xl sm:text-2xl font-bold gradient-text"
          >
            KM
          </motion.h1>
          <div className="flex gap-4 sm:gap-6 text-sm sm:text-base">
            <Link href="/landing" className="hover:text-purple-400 transition">Home</Link>
            <Link href="/projects" className="hover:text-purple-400 transition">Projects</Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="min-h-screen flex items-center justify-center px-4 sm:px-6 pt-20">
        <div className="text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-9xl font-bold mb-4 sm:mb-6 gradient-text leading-tight">
              Kholikov Meronshokh
            </h1>
            <p className="text-lg sm:text-xl md:text-2xl lg:text-3xl text-gray-400 mb-8 sm:mb-12">
              Developer / Creator / Builder
            </p>
            <Link href="/projects">
              <button className="btn-primary text-sm sm:text-base">
                View My Work
              </button>
            </Link>
          </motion.div>

          {/* Animated Background */}
          <div className="absolute inset-0 -z-10 overflow-hidden">
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
            <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-green-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '1s' }}></div>
          </div>
        </div>
      </section>

      {/* Featured Projects */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-20">
        <motion.h2 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          className="text-3xl sm:text-4xl font-bold mb-8 sm:mb-12 text-center gradient-text"
        >
          Featured Projects
        </motion.h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project: any, index) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -10 }}
              className="glass rounded-xl overflow-hidden cursor-pointer"
            >
              <Link href={`/project/${project.id}`}>
                <div className="aspect-video relative overflow-hidden bg-gray-900">
                  {project.images && project.images.length > 0 ? (
                    <img 
                      src={project.images[0]} 
                      alt={project.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-600">
                      No image
                    </div>
                  )}
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold mb-2">{project.title}</h3>
                  {project.category && (
                    <span className="inline-block text-xs px-2 py-1 rounded-full bg-purple-600/30 text-purple-300 mb-2">
                      {project.category}
                    </span>
                  )}
                  <p className="text-gray-400 line-clamp-2">{project.description}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        <div className="text-center mt-12">
          <Link href="/projects">
            <button className="btn-primary">
              View All Projects
            </button>
          </Link>
        </div>
      </section>
    </div>
  )
}
