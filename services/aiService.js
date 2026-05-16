// AI Service Module - Job matching, predictions, and recommendations

async function matchJobToSkills(job, userSkills) {
    const matchCount = job.skills.filter(skill => 
        userSkills.some(us => us.toLowerCase().includes(skill.toLowerCase()) || skill.toLowerCase().includes(us.toLowerCase()))
    ).length;
    
    const matchPercentage = Math.round((matchCount / job.skills.length) * 100);
    
    return {
        jobId: job.id,
        title: job.title,
        matchPercentage: matchPercentage,
        isMatch: matchCount > 0,
        matchLevel: matchPercentage >= 80 ? 'Excellent' : matchPercentage >= 60 ? 'Good' : matchPercentage >= 40 ? 'Fair' : 'Low'
    };
}

async function predictMarketTrend(skill) {
    const trends = {
        'graphic design': { 
            demand: 'High', 
            outlook: 'Growing', 
            nextQuarter: '+15%',
            riskLevel: 'Low',
            recommendedCourses: ['UI/UX Design', 'Motion Graphics', 'Brand Identity']
        },
        'web development': { 
            demand: 'Very High', 
            outlook: 'Strong', 
            nextQuarter: '+25%',
            riskLevel: 'Low',
            recommendedCourses: ['React/Next.js', 'Node.js', 'TypeScript']
        },
        'digital marketing': { 
            demand: 'High', 
            outlook: 'Growing', 
            nextQuarter: '+20%',
            riskLevel: 'Low',
            recommendedCourses: ['Google Analytics', 'Meta Ads', 'SEO']
        },
        'data entry': { 
            demand: 'Moderate', 
            outlook: 'Stable', 
            nextQuarter: '+8%',
            riskLevel: 'Medium',
            recommendedCourses: ['Excel Advanced', 'Google Sheets', 'Data Analysis']
        },
        'video editing': { 
            demand: 'High', 
            outlook: 'Growing', 
            nextQuarter: '+18%',
            riskLevel: 'Low',
            recommendedCourses: ['Premiere Pro', 'After Effects', 'DaVinci Resolve']
        }
    };
    
    const normalized = skill.toLowerCase();
    for (const [key, value] of Object.entries(trends)) {
        if (normalized.includes(key)) {
            return value;
        }
    }
    
    return { 
        demand: 'Moderate', 
        outlook: 'Stable', 
        nextQuarter: '+10%',
        riskLevel: 'Medium',
        recommendedCourses: ['Skill Development', 'Portfolio Building', 'Networking']
    };
}

async function generateTrainingRecommendation(missingSkills) {
    const recommendations = missingSkills.map(skill => {
        const courses = {
            'Graphic Design': { name: 'Complete Graphic Design Course', duration: '4 weeks', platform: 'Wealthy ME Learning' },
            'Web Development': { name: 'Full Stack Web Development', duration: '8 weeks', platform: 'Wealthy ME Learning' },
            'Digital Marketing': { name: 'Digital Marketing Mastery', duration: '6 weeks', platform: 'Wealthy ME Learning' },
            'Data Entry': { name: 'Excel for Professionals', duration: '2 weeks', platform: 'Wealthy ME Learning' },
            'Video Editing': { name: 'Video Editing with Premiere Pro', duration: '4 weeks', platform: 'Wealthy ME Learning' }
        };
        
        const course = courses[skill] || { name: `${skill} Fundamentals`, duration: '3 weeks', platform: 'Wealthy ME Learning' };
        
        return {
            skill: skill,
            course: course.name,
            duration: course.duration,
            platform: course.platform,
            estimatedCost: 'Free for Wealthy ME users'
        };
    });
    
    return recommendations;
}

async function calculateTrustScore(reviews, jobsCompleted, responseTime) {
    let score = 50; // Base score
    
    // Reviews factor (up to +25)
    if (reviews.length > 0) {
        const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
        score += (avgRating - 3) * 8;
    }
    
    // Jobs completed factor (up to +15)
    score += Math.min(15, jobsCompleted * 1.5);
    
    // Response time factor (up to +10)
    if (responseTime < 60) score += 10;
    else if (responseTime < 120) score += 5;
    else if (responseTime < 300) score += 2;
    
    return Math.min(100, Math.max(0, Math.round(score)));
}

module.exports = { 
    matchJobToSkills, 
    predictMarketTrend, 
    generateTrainingRecommendation,
    calculateTrustScore
};