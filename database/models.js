// Database Models - MongoDB schemas (optional, for production use)

const mongoose = require('mongoose');

// User Schema
const UserSchema = new mongoose.Schema({
    phone: { type: String, unique: true, required: true },
    name: { type: String, required: true },
    userType: { type: String, enum: ['freelancer', 'trader'], required: true },
    skills: [{ type: String }],
    businessName: { type: String },
    trustScore: { type: Number, default: 50 },
    balance: { type: Number, default: 0 },
    jobsCompleted: { type: Number, default: 0 },
    rating: { type: Number, default: 0 },
    virtualAccount: { type: String },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

// Job Schema
const JobSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String },
    budget: { type: Number, required: true },
    skills: [{ type: String, required: true }],
    postedBy: { type: String, required: true },
    postedByPhone: { type: String, required: true },
    assignedTo: { type: String },
    status: { type: String, enum: ['open', 'in_progress', 'completed', 'cancelled'], default: 'open' },
    escrowReference: { type: String },
    createdAt: { type: Date, default: Date.now },
    completedAt: { type: Date }
});

// Application Schema
const ApplicationSchema = new mongoose.Schema({
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
    freelancerPhone: { type: String, required: true },
    freelancerName: { type: String, required: true },
    proposal: { type: String },
    bidAmount: { type: Number },
    status: { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending' },
    appliedAt: { type: Date, default: Date.now }
});

// Review Schema
const ReviewSchema = new mongoose.Schema({
    reviewerPhone: { type: String, required: true },
    reviewerName: { type: String, required: true },
    targetPhone: { type: String, required: true },
    targetName: { type: String, required: true },
    rating: { type: Number, min: 1, max: 5, required: true },
    comment: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
});

// Inventory Schema
const InventorySchema = new mongoose.Schema({
    phone: { type: String, required: true },
    productName: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, default: 1 },
    category: { type: String },
    imageUrl: { type: String },
    confidence: { type: Number },
    scannedAt: { type: Date, default: Date.now }
});

// Transaction Schema
const TransactionSchema = new mongoose.Schema({
    reference: { type: String, unique: true },
    fromPhone: { type: String },
    toPhone: { type: String },
    amount: { type: Number, required: true },
    type: { type: String, enum: ['deposit', 'withdrawal', 'payment', 'transfer'] },
    status: { type: String, enum: ['pending', 'completed', 'failed'], default: 'pending' },
    description: { type: String },
    createdAt: { type: Date, default: Date.now }
});

// Create models (only if mongoose is connected)
let User, Job, Application, Review, Inventory, Transaction;

if (mongoose.connection.readyState === 0) {
    // Models will be created when connection is established
    User = mongoose.model('User', UserSchema);
    Job = mongoose.model('Job', JobSchema);
    Application = mongoose.model('Application', ApplicationSchema);
    Review = mongoose.model('Review', ReviewSchema);
    Inventory = mongoose.model('Inventory', InventorySchema);
    Transaction = mongoose.model('Transaction', TransactionSchema);
} else {
    User = mongoose.model('User', UserSchema);
    Job = mongoose.model('Job', JobSchema);
    Application = mongoose.model('Application', ApplicationSchema);
    Review = mongoose.model('Review', ReviewSchema);
    Inventory = mongoose.model('Inventory', InventorySchema);
    Transaction = mongoose.model('Transaction', TransactionSchema);
}

module.exports = { User, Job, Application, Review, Inventory, Transaction };