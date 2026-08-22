import dotenv from 'dotenv';
dotenv.config();

import app from './app';
import { connectDB } from './config/database';
import { Category } from './models/Category.model';

const PORT = process.env.PORT || 5000;

const seedDefaultCategories = async (): Promise<void> => {
  const categories = [
    { name: 'Technology', slug: 'technology', description: 'Software, tools, and digital culture', color: '#2563eb' },
    { name: 'AI & Machine Learning', slug: 'ai-machine-learning', description: 'Artificial intelligence and intelligent systems', color: '#7c3aed' },
    { name: 'Web Development', slug: 'web-development', description: 'Frontend, backend, and full-stack development', color: '#0891b2' },
    { name: 'Programming', slug: 'programming', description: 'Languages, patterns, and engineering practice', color: '#4f46e5' },
    { name: 'Data Science', slug: 'data-science', description: 'Data analysis, visualization, and insight', color: '#0f766e' },
    { name: 'Cybersecurity', slug: 'cybersecurity', description: 'Security, privacy, and resilient systems', color: '#be123c' },
    { name: 'Career', slug: 'career', description: 'Work, careers, and professional growth', color: '#ca8a04' },
    { name: 'Education', slug: 'education', description: 'Learning, teaching, and personal growth', color: '#059669' },
    { name: 'Student Life', slug: 'student-life', description: 'The ordinary chaos of college and campus life', color: '#db2777' },
    { name: 'Personal Growth', slug: 'personal-growth', description: 'Honest reflections on confidence and change', color: '#9333ea' },
    { name: 'Productivity', slug: 'productivity', description: 'Practical experiments with time and attention', color: '#0284c7' },
    { name: 'Lifestyle', slug: 'lifestyle', description: 'Ideas for living well and intentionally', color: '#d97706' },
    { name: 'Culture', slug: 'culture', description: 'Arts, society, and the world around us', color: '#dc2626' },
  ];

  await Promise.all(
    categories.map(({ name, slug, description, color }) =>
      Category.findOneAndUpdate(
        { name },
        { $set: { slug, description, color }, $setOnInsert: { name } },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      )
    )
  );
};

const startServer = async (): Promise<void> => {
  try {
    await connectDB();
    await seedDefaultCategories();
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT} in ${process.env.NODE_ENV} mode`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
