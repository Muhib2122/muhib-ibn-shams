/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { collection, getDocs, setDoc, doc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import {
  initialProfile,
  initialHero,
  initialEducation,
  initialSkills,
  initialProjects,
  initialResearch,
  initialExperience,
  initialCertificates,
  initialAchievements,
  initialResume,
  initialServices,
  initialSocialLinks,
  initialSiteSettings
} from '../data/seedData';

export async function seedDatabaseIfEmpty() {
  try {
    // Only attempt seeding if user is authenticated as admin
    if (!auth.currentUser) {
      console.log('Skipping auto-seed: Admin not signed in. Public users have read-only access.');
      return;
    }

    const profileSnap = await getDocs(collection(db, 'profile'));
    if (!profileSnap.empty) {
      console.log('Database already seeded.');
      return;
    }

    console.log('Seeding initial portfolio data into Firestore...');

    // Profile
    await setDoc(doc(db, 'profile', 'main'), initialProfile);

    // Hero
    await setDoc(doc(db, 'hero', 'main'), initialHero);

    // Resume
    await setDoc(doc(db, 'resume', 'main'), initialResume);

    // Site Settings
    await setDoc(doc(db, 'siteSettings', 'main'), initialSiteSettings);

    // Education
    for (const [index, item] of initialEducation.entries()) {
      await setDoc(doc(db, 'education', `edu_${index + 1}`), item);
    }

    // Skills
    for (const [index, item] of initialSkills.entries()) {
      await setDoc(doc(db, 'skills', `skill_${index + 1}`), item);
    }

    // Projects
    for (const item of initialProjects) {
      await setDoc(doc(db, 'projects', item.slug), item);
    }

    // Research
    for (const [index, item] of initialResearch.entries()) {
      await setDoc(doc(db, 'research', `research_${index + 1}`), item);
    }

    // Experience
    for (const [index, item] of initialExperience.entries()) {
      await setDoc(doc(db, 'experience', `exp_${index + 1}`), item);
    }

    // Certificates
    for (const [index, item] of initialCertificates.entries()) {
      await setDoc(doc(db, 'certificates', `cert_${index + 1}`), item);
    }

    // Achievements
    for (const [index, item] of initialAchievements.entries()) {
      await setDoc(doc(db, 'achievements', `ach_${index + 1}`), item);
    }

    // Services
    for (const [index, item] of initialServices.entries()) {
      await setDoc(doc(db, 'services', `srv_${index + 1}`), item);
    }

    // Social Links
    for (const [index, item] of initialSocialLinks.entries()) {
      await setDoc(doc(db, 'socialLinks', `soc_${index + 1}`), item);
    }

    console.log('Database seeding completed successfully.');
  } catch (error) {
    console.error('Error seeding database:', error);
  }
}
