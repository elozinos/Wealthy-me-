// Market Handler Module - AI-powered market trends and predictions

const marketData = {
    'graphic design': {
        demand: 'High',
        growth: '+25%',
        opportunities: [
            'Logo design: NGN30,000-100,000',
            'Social media graphics: NGN20,000-50,000/month',
            'UI/UX design: NGN80,000-200,000',
            'Print design: NGN40,000-120,000'
        ],
        trendingSkills: ['Motion Design', '3D Design', 'Figma', 'Adobe Illustrator'],
        salary: 'NGN80,000 - NGN250,000/month',
        outlook: 'Growing',
        nextQuarterPrediction: '+15%'
    },
    'web development': {
        demand: 'Very High',
        growth: '+40%',
        opportunities: [
            'WordPress development: NGN50,000-150,000',
            'React/Next.js: NGN100,000-300,000',
            'E-commerce: NGN80,000-200,000',
            'Mobile apps: NGN150,000-400,000'
        ],
        trendingSkills: ['Next.js', 'Tailwind CSS', 'Node.js', 'TypeScript'],
        salary: 'NGN150,000 - NGN500,000/month',
        outlook: 'Strong',
        nextQuarterPrediction: '+25%'
    },
    'digital marketing': {
        demand: 'High',
        growth: '+35%',
        opportunities: [
            'Social media management: NGN80,000-200,000/month',
            'SEO optimization: NGN50,000-150,000',
            'Google Ads: NGN70,000-150,000',
            'Email marketing: NGN40,000-100,000'
        ],
        trendingSkills: ['Meta Ads', 'Google Analytics', 'SEO', 'Content Strategy'],
        salary: 'NGN100,000 - NGN300,000/month',
        outlook: 'Growing',
        nextQuarterPrediction: '+20%'
    },
    'data entry': {
        demand: 'Moderate',
        growth: '+10%',
        opportunities: [
            'Excel data cleaning: NGN20,000-50,000',
            'Virtual assistant: NGN30,000-80,000/month',
            'CRM data management: NGN40,000-100,000',
            'Data processing: NGN25,000-60,000'
        ],
        trendingSkills: ['Excel', 'Google Sheets', 'CRM Software', 'Data Cleaning'],
        salary: 'NGN40,000 - NGN120,000/month',
        outlook: 'Stable',
        nextQuarterPrediction: '+8%'
    },
    'video editing': {
        demand: 'High',
        growth: '+30%',
        opportunities: [
            'YouTube video editing: NGN50,000-150,000/month',
            'Social media reels: NGN30,000-80,000/month',
            'Corporate videos: NGN80,000-200,000',
            'Wedding videos: NGN100,000-250,000'
        ],
        trendingSkills: ['Premiere Pro', 'After Effects', 'DaVinci Resolve', 'CapCut'],
        salary: 'NGN70,000 - NGN200,000/month',
        outlook: 'Growing',
        nextQuarterPrediction: '+18%'
    }
};

async function getMarketTrends(skill) {
    const normalized = skill.toLowerCase();
    
    for (const [key, value] of Object.entries(marketData)) {
        if (normalized.includes(key)) {
            return value;
        }
    }
    
    // Return default if skill not found
    return {
        demand: 'Growing',
        growth: '+15%',
        opportunities: [
            'Freelance platforms: NGN40,000-150,000',
            'Remote work: NGN50,000-200,000',
            'Local businesses: NGN30,000-100,000'
        ],
        trendingSkills: ['Digital literacy', 'Communication', 'Time management'],
        salary: 'NGN50,000 - NGN150,000/month',
        outlook: 'Stable',
        nextQuarterPrediction: '+10%'
    };
}

async function getDailyOpportunities(sendMessage, phone) {
    const opportunities = [
        "Remote Graphic Design jobs increased by 25% this month. UI/UX designers are in highest demand.",
        "Web developers with React skills are earning 40% more than last year. Learn Next.js for even higher rates.",
        "Digital marketing for e-commerce is growing fast. SEO specialists are seeing 35% more job posts.",
        "Video editors are in high demand for social media content. Short-form video editing pays NGN50,000-100,000/month.",
        "Data entry roles are shifting to data analysis. Learn Excel and Google Sheets to stay competitive."
    ];
    
    const randomIndex = Math.floor(Math.random() * opportunities.length);
    const opportunity = opportunities[randomIndex];
    
    await sendMessage(phone, `[DAILY MARKET OPPORTUNITY]\n\n${opportunity}\n\nSend "TRENDS" for personalized market insights based on your skills.`);
}

async function getSkillRecommendation(currentSkills, sendMessage, phone) {
    const allSkills = ['Graphic Design', 'Web Development', 'Digital Marketing', 'Data Entry', 'Video Editing'];
    const missingSkills = allSkills.filter(skill => 
        !currentSkills.some(cs => cs.toLowerCase().includes(skill.toLowerCase()))
    );
    
    if (missingSkills.length === 0) {
        await sendMessage(phone, "You have all the top skills! Consider specializing in one area to become an expert.");
        return;
    }
    
    const recommendation = missingSkills[0];
    const trend = await getMarketTrends(recommendation);
    
    await sendMessage(phone, `[SKILL RECOMMENDATION]\n\nBased on market trends, consider learning ${recommendation}.\n\nDemand: ${trend.demand}\nGrowth: ${trend.growth}\nEarnings: ${trend.salary}\n\nSend "TRENDS ${recommendation}" for more details.`);
}

module.exports = { getMarketTrends, getDailyOpportunities, getSkillRecommendation };
