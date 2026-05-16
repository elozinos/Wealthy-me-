// Message Handler Module - Processes all incoming text messages

const users = new Map();
const jobs = [];
const applications = new Map();

async function handleMessage(phone, message, sendMessage, sendInteractive) {
    const user = users.get(phone) || { step: 'new', phone: phone };
    const msg = message.toLowerCase().trim();
    
    // Registration flow
    if (msg === 'start' || msg === 'register') {
        user.step = 'name';
        users.set(phone, user);
        await sendMessage(phone, "WELCOME TO WEALTHY ME\n\nWhat is your full name?");
        return;
    }
    
    if (user.step === 'name') {
        user.name = message;
        user.step = 'type';
        users.set(phone, user);
        await sendInteractive(phone, `Hello ${user.name}, are you a...`, ['Freelancer', 'Business Owner']);
        return;
    }
    
    if (user.step === 'type') {
        user.userType = message === 'Freelancer' ? 'freelancer' : 'trader';
        user.step = 'skills';
        users.set(phone, user);
        
        if (user.userType === 'freelancer') {
            await sendMessage(phone, "What are your skills? (comma-separated)\n\nExample: Graphic Design, Web Development");
        } else {
            await sendMessage(phone, "What is your business name?");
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
        
        await sendMessage(phone, `REGISTRATION COMPLETE\n\nName: ${user.name}\nSkills: ${user.skills.join(', ')}\nTrust Score: ${user.trustScore}%\n\nSend "MENU" to see all commands.`);
        return;
    }
    
    if (user.step === 'skills' && user.userType === 'trader') {
        user.businessName = message;
        user.step = 'complete';
        user.trustScore = 50;
        users.set(phone, user);
        
        await sendMessage(phone, `REGISTRATION COMPLETE\n\nBusiness: ${user.businessName}\nTrust Score: ${user.trustScore}%\n\nSend "MENU" to see all commands.`);
        return;
    }
    
    // Default response for unrecognized commands
    if (!user.step || user.step === 'complete') {
        await sendMessage(phone, "Command not recognized. Send 'MENU' for help or 'REGISTER' to create an account.");
    }
}

module.exports = { handleMessage };