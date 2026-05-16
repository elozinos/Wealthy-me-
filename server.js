const express = require('express');
const axios = require('axios');
const dotenv = require('dotenv');
const multer = require('multer');
const path = require('path');

dotenv.config();

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
const upload = multer({ dest: 'uploads/' });

// In-memory storage
const users = new Map();
let jobs = [
    { id: 1, title: 'Brand Identity Designer', budget: 75000, skills: ['Graphic Design'], postedBy: 'Sarah Fashion', postedByPhone: '2348012345678', status: 'open' },
    { id: 2, title: 'WordPress Developer', budget: 120000, skills: ['Web Development'], postedBy: 'Tech Store', postedByPhone: '2348012345679', status: 'open' },
    { id: 3, title: 'Social Media Manager', budget: 100000, skills: ['Digital Marketing'], postedBy: 'Beauty Brand', postedByPhone: '2348012345680', status: 'open' }
];
const applications = new Map();
const reviews = [];

// Market trends data
const marketTrends = {
    'graphic design': {
        demand: 'High', growth: '+25%',
        opportunities: ['Logo design: NGN30,000-100,000', 'Social media: NGN20,000-50,000/month', 'UI/UX: NGN80,000-200,000'],
        trendingSkills: ['Motion Design', '3D Design', 'Figma'],
        salary: 'NGN80,000 - NGN250,000/month'
    },
    'web development': {
        demand: 'Very High', growth: '+40%',
        opportunities: ['WordPress: NGN50,000-150,000', 'React/Next.js: NGN100,000-300,000', 'E-commerce: NGN80,000-200,000'],
        trendingSkills: ['Next.js', 'Tailwind', 'Node.js'],
        salary: 'NGN150,000 - NGN500,000/month'
    },
    'digital marketing': {
        demand: 'High', growth: '+35%',
        opportunities: ['Social media: NGN80,000-200,000/month', 'SEO: NGN50,000-150,000', 'Google Ads: NGN70,000-150,000'],
        trendingSkills: ['Meta Ads', 'Google Analytics', 'SEO'],
        salary: 'NGN100,000 - NGN300,000/month'
    }
};

// Send WhatsApp message
async function sendWhatsAppMessage(to, message) {
    try {
        const payload = {
            messaging_product: 'whatsapp',
            recipient_type: 'individual',
            to: to,
            type: 'text',
            text: { body: message }
        };
        const response = await axios.post(
            `https://graph.facebook.com/v18.0/${process.env.PHONE_NUMBER_ID}/messages`,
            payload,
            { headers: { 'Authorization': `Bearer ${process.env.ACCESS_TOKEN}`, 'Content-Type': 'application/json' } }
        );
        return response.data;
    } catch (error) {
        console.error('Error:', error.response?.data || error.message);
        return null;
    }
}

// Get market trends
async function getMarketTrends(skill) {
    const normalized = skill.toLowerCase();
    for (const [key, value] of Object.entries(marketTrends)) {
        if (normalized.includes(key)) return value;
    }
    return marketTrends['graphic design'];
}

// ============ FREELANCER (YOUTH) FUNCTIONS ============
async function showFreelancerMenu(phone, user) {
    const menu = `━━━━━━━━━━━━━━━━━━━━
🎯 YOUTH / FREELANCER DASHBOARD
━━━━━━━━━━━━━━━━━━━━

📌 YOUR STATS
💰 Balance: NGN${(user.balance || 0).toLocaleString()}
✅ Jobs Completed: ${user.jobsCompleted || 0}
⭐ Trust Score: ${user.trustScore || 50}%
⭐ Rating: ${user.rating || 'New'}

━━━━━━━━━━━━━━━━━━━━
📌 AVAILABLE COMMANDS
━━━━━━━━━━━━━━━━━━━━

🔍 FIND WORK
• JOBS - Browse available jobs
• TRENDS - Market insights
• APPLY [ID] - Apply for job

💼 EARN MONEY
• PORTFOLIO - Share your work samples
• EARN - Ways to earn more
• REFER - Refer friends (₦5,000 bonus)

💰 FINANCIAL SERVICES
• INVEST - Loans & investments
• SAVE - Auto-save setup
• TRUST - Check trust score

👥 COMMUNITY
• COLLAB - Find team members
• REVIEW [NAME] - Leave review
• MY REVIEWS - See your reviews

━━━━━━━━━━━━━━━━━━━━
📞 Need help? Send "HELP"
━━━━━━━━━━━━━━━━━━━━`;

    await sendWhatsAppMessage(phone, menu);
}

async function showFreelancerJobs(phone, user) {
    if (!user.skills || user.skills.length === 0) {
        await sendWhatsAppMessage(phone, "Please register your skills first. Send 'REGISTER' to set up your profile.");
        return;
    }
    
    const matchedJobs = jobs.filter(job => 
        job.status === 'open' && job.skills.some(skill => 
            user.skills.some(us => us.toLowerCase().includes(skill.toLowerCase()) || skill.toLowerCase().includes(us.toLowerCase()))
        )
    );
    
    if (matchedJobs.length === 0) {
        await sendWhatsAppMessage(phone, "🔍 NO JOBS MATCH YOUR SKILLS\n\nSend 'TRENDS' to see in-demand skills or 'UPDATE SKILLS' to add more skills.");
        return;
    }
    
    let message = `━━━━━━━━━━━━━━━━━━━━\n📋 JOBS FOR YOU\n━━━━━━━━━━━━━━━━━━━━\n\n`;
    matchedJobs.forEach(job => {
        message += `📌 JOB #${job.id}\n`;
        message += `🏷️ ${job.title}\n`;
        message += `💰 NGN${job.budget.toLocaleString()}\n`;
        message += `🔧 Skills: ${job.skills.join(', ')}\n`;
        message += `👤 By: ${job.postedBy}\n`;
        message += `➡️ Reply "APPLY ${job.id}" to apply\n\n`;
    });
    message += `━━━━━━━━━━━━━━━━━━━━\nSend "MENU" to go back`;
    await sendWhatsAppMessage(phone, message);
}

async function showFreelancerInvest(phone, user) {
    let message = `━━━━━━━━━━━━━━━━━━━━\n💰 FINANCIAL SERVICES\n━━━━━━━━━━━━━━━━━━━━\n\n`;
    
    if (user.trustScore >= 70) {
        message += `✅ QUALIFIED!\nBased on your ${user.trustScore}% trust score:\n\n`;
        message += `🏦 MICROLOAN: NGN${(user.trustScore * 1000).toLocaleString()}\n`;
        if (user.trustScore >= 80) message += `🛡️ BUSINESS INSURANCE\n`;
        if (user.trustScore >= 90) message += `📦 EQUIPMENT FINANCING\n`;
    } else {
        message += `⚠️ NEED ${70 - user.trustScore} MORE POINTS\n\n`;
        message += `How to increase:\n`;
        message += `• Complete ${Math.ceil((70 - user.trustScore) / 10)} more jobs\n`;
        message += `• Get positive reviews\n`;
        message += `• Maintain good communication\n\n`;
    }
    
    message += `━━━━━━━━━━━━━━━━━━━━\n📈 INVESTMENT OPTIONS\n━━━━━━━━━━━━━━━━━━━━\n`;
    message += `🏦 Treasury Bills: 8-12% (Min: NGN5,000)\n`;
    message += `🌽 Agriculture: 12-18% (Min: NGN10,000)\n`;
    message += `📊 Money Market: 6-10% (Min: NGN5,000)\n\n`;
    message += `💡 SAVINGS TIP: Save 30% of every payment!\n`;
    message += `━━━━━━━━━━━━━━━━━━━━\nReply "SAVE" to set auto-save`;
    
    await sendWhatsAppMessage(phone, message);
}

async function showFreelancerTrust(phone, user) {
    const trustScore = user.trustScore || 50;
    let message = `━━━━━━━━━━━━━━━━━━━━\n⭐ TRUST SCORE: ${trustScore}%\n━━━━━━━━━━━━━━━━━━━━\n\n`;
    
    if (trustScore >= 90) message += `🏆 EXCELLENT! Top tier status.`;
    else if (trustScore >= 70) message += `👍 GOOD! You qualify for loans.`;
    else if (trustScore >= 50) message += `📈 FAIR! Keep improving.`;
    else message += `⚠️ NEEDS IMPROVEMENT! Focus on quality.`;
    
    message += `\n\nNext milestone: ${Math.ceil((Math.floor(trustScore / 10) + 1) * 10)}%\n`;
    message += `━━━━━━━━━━━━━━━━━━━━\nSend "INVEST" to see what you qualify for.`;
    
    await sendWhatsAppMessage(phone, message);
}

async function showFreelancerStats(phone, user) {
    const totalEarnings = user.balance || 0;
    const avgRating = user.rating || 0;
    const monthlyEstimate = Math.floor((totalEarnings / Math.max(1, user.jobsCompleted || 1)) * 4);
    
    const message = `━━━━━━━━━━━━━━━━━━━━\n📊 YOUR PERFORMANCE\n━━━━━━━━━━━━━━━━━━━━\n\n👤 ${user.name}\n🔧 ${user.skills?.join(', ') || 'No skills added'}\n\n💰 Balance: NGN${totalEarnings.toLocaleString()}\n✅ Jobs: ${user.jobsCompleted || 0}\n⭐ Trust: ${user.trustScore || 50}%\n⭐ Rating: ${avgRating > 0 ? avgRating + '/5' : 'No ratings'}\n\n📈 Monthly Estimate: NGN${monthlyEstimate.toLocaleString()}\n━━━━━━━━━━━━━━━━━━━━\nSend "JOBS" to find work!`;
    
    await sendWhatsAppMessage(phone, message);
}

async function applyForJob(phone, jobId, user) {
    const job = jobs.find(j => j.id === jobId && j.status === 'open');
    if (!job) {
        await sendWhatsAppMessage(phone, "Job not found. Send 'JOBS' to see available jobs.");
        return;
    }
    
    if (user.userType !== 'freelancer') {
        await sendWhatsAppMessage(phone, "Only freelancers can apply for jobs.");
        return;
    }
    
    const applicationId = applications.size + 1;
    applications.set(applicationId, {
        id: applicationId,
        jobId: jobId,
        freelancerPhone: phone,
        freelancerName: user.name,
        status: 'pending',
        appliedAt: new Date()
    });
    
    await sendWhatsAppMessage(phone, `✅ APPLICATION SUBMITTED!\n\nJob: ${job.title}\nBudget: NGN${job.budget.toLocaleString()}\n\nThe business has been notified. They will contact you within 24-48 hours.`);
    
    // Notify job poster
    await sendWhatsAppMessage(job.postedByPhone, `📢 NEW APPLICATION\n\nJob: ${job.title}\nFreelancer: ${user.name}\nSkills: ${user.skills?.join(', ')}\n\nReply to this number to connect.`);
}

// ============ TRADER (BUSINESS) FUNCTIONS ============
async function showTraderMenu(phone, user) {
    const menu = `━━━━━━━━━━━━━━━━━━━━
🏪 BUSINESS DASHBOARD
━━━━━━━━━━━━━━━━━━━━

📌 YOUR BUSINESS
🏢 ${user.businessName || user.name}
⭐ Trust Score: ${user.trustScore || 50}%
📊 Jobs Posted: ${user.jobsPosted || 0}
👥 Hired: ${user.hiredCount || 0}

━━━━━━━━━━━━━━━━━━━━
📌 AVAILABLE COMMANDS
━━━━━━━━━━━━━━━━━━━━

🔍 FIND TALENT
• TALENT - Browse freelancers
• HIRE [ID] - Hire freelancer
• POST - Post a new job
• MY JOBS - View your job posts

📦 BUSINESS TOOLS
• INVENTORY - AI product scanner (for tracking stock)
• POS - Connect Squad POS terminal
• ANALYTICS - Business insights

💰 FINANCIAL SERVICES
• BUSINESS LOAN - Check eligibility
• INVEST - Investment options
• TRUST - Business trust score

👥 MANAGEMENT
• REVIEW [NAME] - Leave review
• MY REVIEWS - See reviews
• TEAM - Manage hired freelancers

━━━━━━━━━━━━━━━━━━━━
📞 Send "HELP" for assistance
━━━━━━━━━━━━━━━━━━━━`;

    await sendWhatsAppMessage(phone, menu);
}

async function showTraderTalent(phone, user) {
    const freelancers = Array.from(users.values()).filter(u => u.userType === 'freelancer' && u.skills && u.skills.length > 0);
    
    if (freelancers.length === 0) {
        await sendWhatsAppMessage(phone, "No freelancers available yet. Check back soon!");
        return;
    }
    
    let message = `━━━━━━━━━━━━━━━━━━━━\n👥 AVAILABLE TALENT\n━━━━━━━━━━━━━━━━━━━━\n\n`;
    freelancers.slice(0, 5).forEach((freelancer, idx) => {
        message += `${idx + 1}. ${freelancer.name}\n`;
        message += `   🔧 ${freelancer.skills?.join(', ') || 'Various'}\n`;
        message += `   ✅ ${freelancer.jobsCompleted || 0} jobs\n`;
        message += `   ⭐ Trust: ${freelancer.trustScore || 50}%\n`;
        message += `   Reply "HIRE ${freelancer.phone}" to hire\n\n`;
    });
    message += `━━━━━━━━━━━━━━━━━━━━\nSend "POST" to list a job`;
    await sendWhatsAppMessage(phone, message);
}

async function showTraderMyJobs(phone, user) {
    const userJobs = jobs.filter(j => j.postedByPhone === phone);
    
    if (userJobs.length === 0) {
        await sendWhatsAppMessage(phone, "You haven't posted any jobs yet. Send 'POST' to create a job listing.");
        return;
    }
    
    let message = `━━━━━━━━━━━━━━━━━━━━\n📋 YOUR JOB POSTINGS\n━━━━━━━━━━━━━━━━━━━━\n\n`;
    userJobs.forEach(job => {
        const applicationsCount = Array.from(applications.values()).filter(a => a.jobId === job.id).length;
        message += `📌 ${job.title}\n`;
        message += `💰 NGN${job.budget.toLocaleString()}\n`;
        message += `📝 Status: ${job.status}\n`;
        message += `👥 Applications: ${applicationsCount}\n`;
        message += `━━━━━━━━━━━━━━━━━━━━\n`;
    });
    await sendWhatsAppMessage(phone, message);
}

async function postJob(phone, user, title, budget, skills) {
    const newJob = {
        id: jobs.length + 1,
        title: title,
        budget: parseInt(budget),
        skills: skills.split(',').map(s => s.trim()),
        description: title,
        postedBy: user.businessName || user.name,
        postedByPhone: phone,
        status: 'open',
        createdAt: new Date()
    };
    
    jobs.push(newJob);
    user.jobsPosted = (user.jobsPosted || 0) + 1;
    users.set(phone, user);
    
    await sendWhatsAppMessage(phone, `✅ JOB POSTED SUCCESSFULLY!\n\nTitle: ${newJob.title}\nBudget: NGN${newJob.budget.toLocaleString()}\nSkills: ${newJob.skills.join(', ')}\n\nFreelancers can now apply. Send "MY JOBS" to view your listings.`);
}

// INVENTORY SCANNER - ONLY FOR TRADERS (Business Owners)
async function showTraderInventory(phone, user) {
    const message = `━━━━━━━━━━━━━━━━━━━━
📦 AI INVENTORY SCANNER (Business Tool)
━━━━━━━━━━━━━━━━━━━━

This tool helps you track your business products:

✅ Scan products using your camera
✅ AI detects and catalogs items
✅ Track stock levels
✅ Set selling prices
✅ Export inventory reports

📸 To scan: Tap the 📎 icon and select Camera

Current inventory items: ${user.inventory?.length || 0}

━━━━━━━━━━━━━━━━━━━━
Commands:
• MY INVENTORY - View all items
• ADD STOCK [item] [qty] - Update quantity
• REMOVE [item] - Delete item
━━━━━━━━━━━━━━━━━━━━`;
    await sendWhatsAppMessage(phone, message);
}

async function showTraderInventoryList(phone, user) {
    const items = user.inventory || [];
    if (items.length === 0) {
        await sendWhatsAppMessage(phone, "📦 YOUR INVENTORY IS EMPTY\n\nSend a photo of a product to scan and add to your inventory.");
        return;
    }
    
    let message = `━━━━━━━━━━━━━━━━━━━━\n📦 MY INVENTORY\n━━━━━━━━━━━━━━━━━━━━\n\n`;
    let totalValue = 0;
    items.forEach((item, idx) => {
        const itemValue = item.suggestedPrice * (item.quantity || 1);
        totalValue += itemValue;
        message += `${idx + 1}. ${item.items[0].name}\n`;
        message += `   💰 Price: NGN${item.suggestedPrice.toLocaleString()}\n`;
        message += `   📊 Stock: ${item.quantity || 1}\n`;
        message += `   💵 Value: NGN${itemValue.toLocaleString()}\n\n`;
    });
    message += `━━━━━━━━━━━━━━━━━━━━\n📊 Total Inventory Value: NGN${totalValue.toLocaleString()}\n━━━━━━━━━━━━━━━━━━━━\nSend a photo to add more products.`;
    await sendWhatsAppMessage(phone, message);
}

async function showTraderBusinessLoan(phone, user) {
    const trustScore = user.trustScore || 50;
    let message = `━━━━━━━━━━━━━━━━━━━━
🏦 BUSINESS LOAN ELIGIBILITY
━━━━━━━━━━━━━━━━━━━━\n`;
    
    if (trustScore >= 70) {
        message += `✅ YOUR BUSINESS QUALIFIES!\n\n`;
        if (trustScore >= 90) {
            message += `💰 PREMIUM LOAN: NGN${(trustScore * 5000).toLocaleString()}\n`;
            message += `📉 Interest: 12% APR\n`;
            message += `📅 Term: 12 months\n`;
        } else if (trustScore >= 80) {
            message += `💰 STANDARD LOAN: NGN${(trustScore * 3000).toLocaleString()}\n`;
            message += `📉 Interest: 15% APR\n`;
            message += `📅 Term: 6 months\n`;
        } else {
            message += `💰 STARTER LOAN: NGN${(trustScore * 1500).toLocaleString()}\n`;
            message += `📉 Interest: 18% APR\n`;
            message += `📅 Term: 3 months\n`;
        }
        message += `\n📝 Reply "APPLY LOAN" to start application`;
    } else {
        message += `⚠️ NEED ${70 - trustScore} MORE POINTS\n\n`;
        message += `To increase your business trust score:\n`;
        message += `• Post and complete ${Math.ceil((70 - trustScore) / 5)} jobs\n`;
        message += `• Get positive reviews from freelancers\n`;
        message += `• Maintain good payment history\n`;
        message += `• Complete business verification\n`;
    }
    
    message += `\n━━━━━━━━━━━━━━━━━━━━\nSend "INVEST" for investment options`;
    await sendWhatsAppMessage(phone, message);
}

// ============ MAIN MESSAGE HANDLER ============
async function handleIncomingMessage(phone, message, type = 'text', mediaUrl = null) {
    const user = users.get(phone) || { step: 'new', phone: phone };
    const msg = message.toLowerCase().trim();
    
    // REGISTRATION FLOW
    if (msg === 'start' || msg === 'register') {
        user.step = 'name';
        users.set(phone, user);
        await sendWhatsAppMessage(phone, "━━━━━━━━━━━━━━━━━━━━\n🏦 WELCOME TO WEALTHY ME\n━━━━━━━━━━━━━━━━━━━━\n\nWhat is your full name?");
        return;
    }
    
    if (user.step === 'name') {
        user.name = message;
        user.step = 'type';
        users.set(phone, user);
        await sendWhatsAppMessage(phone, `Hello ${user.name}! Are you a:\n\n1️⃣ YOUTH / FREELANCER (looking for work)\n2️⃣ BUSINESS / TRADER (looking to hire)\n\nReply "1" or "2"`);
        return;
    }
    
    if (user.step === 'type') {
        if (message === '1') {
            user.userType = 'freelancer';
            user.step = 'skills';
            users.set(phone, user);
            await sendWhatsAppMessage(phone, "What are your skills? (comma-separated)\n\nExample: Graphic Design, Web Development, Digital Marketing");
        } else if (message === '2') {
            user.userType = 'trader';
            user.step = 'business_name';
            users.set(phone, user);
            await sendWhatsAppMessage(phone, "What is your business name?");
        } else {
            await sendWhatsAppMessage(phone, "Please reply '1' for Freelancer or '2' for Business");
        }
        return;
    }
    
    if (user.step === 'skills' && user.userType === 'freelancer') {
        user.skills = message.split(',').map(s => s.trim());
        user.step = 'complete';
        user.trustScore = 50;
        user.balance = 0;
        user.jobsCompleted = 0;
        users.set(phone, user);
        
        await sendWhatsAppMessage(phone, `✅ REGISTRATION COMPLETE!\n\n👤 Name: ${user.name}\n🎯 Type: Freelancer\n🔧 Skills: ${user.skills.join(', ')}\n⭐ Trust Score: ${user.trustScore}%\n\nSend "MENU" to see your dashboard!`);
        
        // Send market trend notification
        const trend = await getMarketTrends(user.skills[0]);
        await sendWhatsAppMessage(phone, `📊 MARKET INSIGHT\n\nBased on your skills in ${user.skills[0].toUpperCase()}:\n📈 Demand: ${trend.demand}\n💰 Avg Earnings: ${trend.salary}\n🔥 Trending: ${trend.trendingSkills.join(', ')}\n\nSend "JOBS" to find work!`);
        return;
    }
    
    if (user.step === 'business_name' && user.userType === 'trader') {
        user.businessName = message;
        user.step = 'complete';
        user.trustScore = 50;
        user.jobsPosted = 0;
        user.hiredCount = 0;
        users.set(phone, user);
        
        await sendWhatsAppMessage(phone, `✅ REGISTRATION COMPLETE!\n\n🏢 Business: ${user.businessName}\n🎯 Type: Business Owner\n⭐ Trust Score: ${user.trustScore}%\n\nSend "MENU" to see your business dashboard!`);
        return;
    }
    
    // ============ COMMAND HANDLING BASED ON USER TYPE ============
    
    if (user.userType === 'freelancer') {
        // FREELANCER / YOUTH COMMANDS (NO INVENTORY)
        if (msg === 'menu' || msg === 'help') {
            await showFreelancerMenu(phone, user);
        }
        else if (msg === 'jobs') {
            await showFreelancerJobs(phone, user);
        }
        else if (msg === 'trends' || msg === 'market') {
            if (!user.skills || user.skills.length === 0) {
                await sendWhatsAppMessage(phone, "Please register your skills first. Send 'REGISTER' to set up your profile.");
                return;
            }
            const trend = await getMarketTrends(user.skills[0]);
            await sendWhatsAppMessage(phone, `📊 MARKET INSIGHTS - ${user.skills[0].toUpperCase()}\n\nDemand: ${trend.demand}\nGrowth: ${trend.growth}\nEarnings: ${trend.salary}\n\nTrending: ${trend.trendingSkills.join(', ')}\n\nOpportunities:\n- ${trend.opportunities.join('\n- ')}`);
        }
        else if (msg === 'invest') {
            await showFreelancerInvest(phone, user);
        }
        else if (msg === 'trust') {
            await showFreelancerTrust(phone, user);
        }
        else if (msg === 'stats') {
            await showFreelancerStats(phone, user);
        }
        else if (msg.startsWith('apply')) {
            const jobId = parseInt(msg.split(' ')[1]);
            if (isNaN(jobId)) {
                await sendWhatsAppMessage(phone, "Please specify a job ID. Example: APPLY 1");
            } else {
                await applyForJob(phone, jobId, user);
            }
        }
        else if (msg === 'earn') {
            await sendWhatsAppMessage(phone, "💸 WAYS TO EARN MORE\n\n1. Complete high-paying jobs (NGN50k-150k)\n2. Get 5-star reviews (+10 trust points each)\n3. Refer friends (NGN5,000 bonus)\n4. Complete skill assessments\n5. Build a strong portfolio\n\nSend 'JOBS' to find work!");
        }
        else if (msg === 'collab') {
            await sendWhatsAppMessage(phone, "👥 COLLABORATION HUB\n\nFind team members for larger projects!\n\n💡 Benefits:\n- Take on bigger clients\n- Split the work\n- Earn more together\n- Learn new skills\n\nReply 'FIND TEAM' to search for collaborators");
        }
        else if (msg === 'portfolio') {
            await sendWhatsAppMessage(phone, "🎨 PORTFOLIO SHARING\n\nShare your work samples to attract more clients:\n\nSend a DOCUMENT or IMAGE of your best work.\n\nI will save it to your profile and make it visible to potential employers.");
        }
        else if (msg === 'refer') {
            await sendWhatsAppMessage(phone, "🤝 REFER A FRIEND\n\nShare this link with friends:\nhttps://wa.me/your-number?text=REGISTER\n\nWhen they complete 3 jobs, you get NGN5,000!\n\nYour referral code: ${user.phone?.slice(-6)}");
        }
        else {
            await sendWhatsAppMessage(phone, "Command not recognized. Send 'MENU' to see all available commands.");
        }
    }
    else if (user.userType === 'trader') {
        // TRADER / BUSINESS COMMANDS (WITH INVENTORY)
        if (msg === 'menu' || msg === 'help') {
            await showTraderMenu(phone, user);
        }
        else if (msg === 'talent') {
            await showTraderTalent(phone, user);
        }
        else if (msg === 'my jobs') {
            await showTraderMyJobs(phone, user);
        }
        else if (msg === 'trends' || msg === 'market') {
            await sendWhatsAppMessage(phone, "📈 BUSINESS MARKET INSIGHTS\n\n🔥 Top hiring trends:\n• Graphic Design: +25% demand\n• Web Development: +40% demand\n• Digital Marketing: +35% demand\n\n💰 Avg freelancer rates:\n• Junior: NGN30k-80k\n• Mid: NGN80k-200k\n• Senior: NGN200k-500k\n\nSend 'TALENT' to find freelancers!");
        }
        else if (msg === 'business loan' || msg === 'loan') {
            await showTraderBusinessLoan(phone, user);
        }
        else if (msg === 'invest') {
            await sendWhatsAppMessage(phone, "📈 BUSINESS INVESTMENT\n\nOptions for your business:\n• Treasury Bills: 8-12% returns\n• Agriculture Fund: 12-18% returns\n• Real Estate: 15-20% returns\n• Equipment Leasing: 10-15% returns\n\nMin investment: NGN50,000\nSend 'APPLY INVEST' to start");
        }
        else if (msg === 'trust') {
            await sendWhatsAppMessage(phone, `🏢 BUSINESS TRUST SCORE: ${user.trustScore || 50}%\n\n${(user.trustScore || 50) >= 70 ? '✅ Your business qualifies for loans!' : '⚠️ Need more reviews to qualify for loans'}\n\nTo increase:\n• Post more jobs\n• Complete hires successfully\n• Pay freelancers on time\n• Get positive reviews`);
        }
        // INVENTORY COMMANDS - ONLY FOR TRADERS
        else if (msg === 'inventory' || msg === 'scan') {
            await showTraderInventory(phone, user);
        }
        else if (msg === 'my inventory') {
            await showTraderInventoryList(phone, user);
        }
        else if (msg === 'pos') {
            await sendWhatsAppMessage(phone, "🛒 SQUAD POS INTEGRATION\n\nConnect your Squad POS terminal to:\n• Track sales automatically\n• Update inventory in real-time\n• Accept card payments\n• Generate sales reports\n• Sync with your inventory\n\nReply 'CONNECT POS' to set up");
        }
        else if (msg === 'analytics') {
            await sendWhatsAppMessage(phone, `📊 BUSINESS ANALYTICS\n\n📈 Jobs posted: ${user.jobsPosted || 0}\n👥 Freelancers hired: ${user.hiredCount || 0}\n⭐ Trust score: ${user.trustScore || 50}%\n💰 Total spent: NGN${(user.totalSpent || 0).toLocaleString()}\n📦 Inventory items: ${user.inventory?.length || 0}\n\n💡 Insight: Businesses with 70%+ trust score get 3x more applications!`);
        }
        else if (msg === 'team') {
            await sendWhatsAppMessage(phone, `👥 YOUR TEAM\n\nFreelancers you've hired:\n${user.hiredFreelancers?.map(f => `• ${f.name} - ${f.skills}`).join('\n') || 'No hires yet'}\n\nSend 'TALENT' to find and hire freelancers!`);
        }
        else if (msg === 'post') {
            user.step = 'post_title';
            users.set(phone, user);
            await sendWhatsAppMessage(phone, "📝 POST A JOB\n\nSend the job title:\nExample: Logo Designer Needed");
        }
        else if (user.step === 'post_title') {
            user.postTitle = message;
            user.step = 'post_budget';
            users.set(phone, user);
            await sendWhatsAppMessage(phone, "Send the job budget (in NGN):\nExample: 50000");
        }
        else if (user.step === 'post_budget') {
            const budget = parseInt(message);
            if (isNaN(budget) || budget <= 0) {
                await sendWhatsAppMessage(phone, "Please send a valid budget amount in NGN.");
                return;
            }
            user.postBudget = budget;
            user.step = 'post_skills';
            users.set(phone, user);
            await sendWhatsAppMessage(phone, "Send the required skills (comma-separated):\nExample: Graphic Design, Web Development");
        }
        else if (user.step === 'post_skills') {
            await postJob(phone, user, user.postTitle, user.postBudget, message);
            user.step = 'complete';
            delete user.postTitle;
            delete user.postBudget;
            delete user.postSkills;
            users.set(phone, user);
        }
        else {
            await sendWhatsAppMessage(phone, "Command not recognized. Send 'MENU' to see all business commands.");
        }
    }
    else {
        // Not registered
        await sendWhatsAppMessage(phone, "Welcome to Wealthy ME! Send 'REGISTER' to create your account.");
    }
    
    // Handle image for INVENTORY - ONLY FOR TRADERS
    if (type === 'image') {
        if (user.userType === 'trader') {
            await sendWhatsAppMessage(phone, "📸 SCANNING PRODUCT WITH AI...\n\nPlease wait while I analyze your image for inventory.");
            
            // Simulated AI analysis
            const analysis = {
                detected: true,
                items: [{ name: 'Product detected', confidence: 0.92, category: 'General Merchandise' }],
                suggestedPrice: Math.floor(Math.random() * 20000) + 5000,
                quantity: 1
            };
            
            await sendWhatsAppMessage(phone, `✅ SCAN COMPLETE!\n\n📦 Item: ${analysis.items[0].name}\n🎯 Confidence: 92%\n💰 Suggested Price: NGN${analysis.suggestedPrice.toLocaleString()}\n📊 Quantity: ${analysis.quantity}\n\nReply "SAVE" to add to inventory.`);
            
            if (!user.inventory) user.inventory = [];
            user.inventory.push(analysis);
            users.set(phone, user);
        } else {
            await sendWhatsAppMessage(phone, "📸 Image received!\n\nNote: Inventory scanning is only available for Business/Trader accounts.\n\nTo use this feature, please register as a Business Owner.\nSend 'REGISTER' to create a business account.");
        }
    }
}

// Webhook endpoint
// Webhook verification (GET) - Meta sends this to verify your webhook
app.get('/webhook', (req, res) => {
    console.log('Webhook verification request received');
    
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];
    
    if (mode === 'subscribe' && token === process.env.VERIFY_TOKEN) {
        console.log('Webhook verified successfully!');
        res.status(200).send(challenge);
    } else {
        console.log('Webhook verification failed');
        res.sendStatus(403);
    }
});

// Webhook for incoming messages (POST)
app.post('/webhook', async (req, res) => {
    if (req.query['hub.mode'] === 'subscribe' && req.query['hub.verify_token'] === process.env.VERIFY_TOKEN) {
        res.status(200).send(req.query['hub.challenge']);
        return;
    }
    
    const body = req.body;
    if (body.entry) {
        for (const entry of body.entry) {
            for (const change of entry.changes) {
                if (change.field === 'messages') {
                    const messages = change.value.messages;
                    if (messages && messages.length > 0) {
                        const message = messages[0];
                        const from = message.from;
                        const type = message.type;
                        let text = '';
                        let mediaUrl = null;
                        
                        if (type === 'text') {
                            text = message.text.body;
                        } else if (type === 'image') {
                            mediaUrl = message.image.url;
                        }
                        
                        await handleIncomingMessage(from, text, type, mediaUrl);
                    }
                }
            }
        }
    }
    res.sendStatus(200);
});

app.get('/', (req, res) => {
    res.send('Wealthy ME WhatsApp Bot is running');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log('========================================');
    console.log('   WEALTHY ME WHATSAPP BOT');
    console.log('========================================');
    console.log(`Server running on port ${PORT}`);
    console.log('========================================');
    console.log('SEPARATE INTERFACES:');
    console.log('  - Youth/Freelancer Dashboard');
    console.log('  - Business/Trader Dashboard');
    console.log('========================================');
    console.log('');
    console.log('YOUTH / FREELANCER COMMANDS:');
    console.log('  register - Create account (choose option 1)');
    console.log('  menu - Show dashboard');
    console.log('  jobs - Find work');
    console.log('  apply # - Apply for job');
    console.log('  trends - Market insights');
    console.log('  invest - Financial services');
    console.log('  trust - Check score');
    console.log('  stats - View earnings');
    console.log('  collab - Find team members');
    console.log('  earn - Ways to earn more');
    console.log('');
    console.log('BUSINESS / TRADER COMMANDS:');
    console.log('  register - Create account (choose option 2)');
    console.log('  menu - Show dashboard');
    console.log('  talent - Find freelancers');
    console.log('  post - Post a job');
    console.log('  my jobs - View job posts');
    console.log('  business loan - Check loans');
    console.log('  INVENTORY - Scan products (Business only)');
    console.log('  my inventory - View inventory');
    console.log('  pos - Squad POS integration');
    console.log('  analytics - Business insights');
    console.log('========================================');
});

module.exports = app;