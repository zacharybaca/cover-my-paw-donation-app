import 'dotenv/config';
import mongoose from 'mongoose';

import User from '../models/User.js';
import Campaign from '../models/Campaign.js';
import Verification from '../models/Verification.js';
import Donation from '../models/Donation.js';
import Notification from '../models/Notification.js';
import EmailLog from '../models/EmailLog.js';
import ProcessedEvent from '../models/ProcessedEvent.js';

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/covermypaw';

const seedDatabase = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB for seeding...');

    // 1. Clear existing development collections
    await Promise.all([
      User.deleteMany({}),
      Campaign.deleteMany({}),
      Verification.deleteMany({}),
      Donation.deleteMany({}),
      Notification.deleteMany({}),
      EmailLog.deleteMany({}),
      ProcessedEvent.deleteMany({}),
    ]);
    console.log('🧹 Cleared existing collections.');

    // 2. Seed Users (using User.create so the 12-round bcrypt pre-save hook runs)
    const [adminUser, ownerOne, ownerTwo, donorOne, donorTwo] = await User.create([
      {
        firstName: 'Alex',
        lastName: 'Rivera',
        email: 'admin@covermypaw.org',
        password: 'Password123!',
        role: 'admin',
        phone: '555-0100',
        bio: 'Platform moderator verifying veterinary clinic invoices.',
        isVerified: true,
      },
      {
        firstName: 'Maya',
        lastName: 'Chen',
        email: 'maya@example.com',
        password: 'Password123!',
        role: 'pet_owner',
        phone: '555-0142',
        bio: 'Dog mom to Barnaby and rescue volunteer in Austin, TX.',
        stripeAccountId: 'acct_seed_maya_express_01',
        connectOnboardingComplete: true,
        payoutsEnabled: true,
        isVerified: true,
      },
      {
        firstName: 'Jordan',
        lastName: 'Patel',
        email: 'jordan@example.com',
        password: 'Password123!',
        role: 'pet_owner',
        phone: '555-0188',
        bio: 'Cat dad trying to cover Luna’s emergency dental & oral surgery.',
        isVerified: true,
      },
      {
        firstName: 'Sam',
        lastName: 'Taylor',
        email: 'sam.donor@example.com',
        password: 'Password123!',
        role: 'donor',
        phone: '555-0123',
        bio: 'Animal lover supporting urgent pet care.',
        isVerified: true,
      },
      {
        firstName: 'Elena',
        lastName: 'Gomez',
        email: 'elena.donor@example.com',
        password: 'Password123!',
        role: 'donor',
        isVerified: true,
      },
    ]);

    // 3. Seed Campaigns across all UI states (active, pending_review, funded, draft)
    const campaigns = await Campaign.insertMany([
      {
        title: 'Emergency GDV Surgery for Barnaby',
        petName: 'Barnaby',
        petSpecies: 'dog',
        petAge: '4 years',
        medicalCondition: 'Gastric Dilatation-Volvulus (GDV)',
        story:
          'Barnaby suffered sudden bloat late Thursday night and needed emergency surgery to untwist his stomach. The procedure went well, and he is recovering in ICU under 24-hour monitoring.',
        targetAmount: 4500,
        raisedAmount: 3420,
        coverImageUrl: 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=800',
        status: 'active',
        ownerId: ownerOne._id,
        vetClinic: {
          name: 'Metro Emergency Veterinary Hospital',
          phone: '555-234-8890',
          address: '412 Oak Ridge Blvd, Austin, TX',
        },
        urgencyLevel: 'critical',
      },
      {
        title: 'Orthopedic Fracture Repair for Luna',
        petName: 'Luna',
        petSpecies: 'cat',
        petAge: '2 years',
        medicalCondition: 'Left Femur Fracture',
        story:
          'Luna slipped from a second-story balcony railing and fractured her left femur. Her orthopedic surgeon recommends internal plate fixation this week so she can walk pain-free again.',
        targetAmount: 2200,
        raisedAmount: 1150,
        coverImageUrl: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=800',
        status: 'active',
        ownerId: ownerTwo._id,
        vetClinic: {
          name: 'Cedar Park Animal Surgical Center',
          phone: '555-890-1122',
          address: '905 Cypress Creek Rd, Cedar Park, TX',
        },
        urgencyLevel: 'urgent',
      },
      {
        title: 'GI Stasis & Dental Care for Clover',
        petName: 'Clover',
        petSpecies: 'rabbit',
        petAge: '3 years',
        medicalCondition: 'Molar Spurs & GI Stasis',
        story:
          'Clover stopped eating due to painful molar spurs that triggered gastrointestinal stasis. She needs sedation dental filing, IV fluids, and follow-up medication from an exotic vet.',
        targetAmount: 650,
        raisedAmount: 200,
        coverImageUrl: 'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?w=800',
        status: 'active',
        ownerId: ownerOne._id,
        vetClinic: {
          name: 'Austin Exotic Pet Clinic',
          phone: '555-443-7701',
          address: '128 Barton Springs Rd, Austin, TX',
        },
        urgencyLevel: 'standard',
      },
      {
        title: 'Foreign Body Endoscopy for Milo',
        petName: 'Milo',
        petSpecies: 'dog',
        petAge: '1 year',
        medicalCondition: 'Intestinal Obstruction',
        story:
          'Milo swallowed part of a rubber chew toy and requires an urgent endoscopic retrieval before it causes an intestinal blockage. We have attached our clinic estimate for review.',
        targetAmount: 1800,
        raisedAmount: 0,
        coverImageUrl: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=800',
        status: 'pending_review',
        ownerId: ownerOne._id,
        vetClinic: {
          name: 'South Congress Vet Care',
          phone: '555-319-4400',
          address: '2200 S Congress Ave, Austin, TX',
        },
        urgencyLevel: 'urgent',
      },
      {
        title: 'Wing Fracture Stabilization for Pip',
        petName: 'Pip',
        petSpecies: 'bird',
        petAge: '5 years',
        medicalCondition: 'Avian Humeral Fracture',
        story:
          'Pip startled during out-of-cage flight and fractured his right wing. Our avian specialist provided a written estimate for radiographs, pin stabilization, and pain management.',
        targetAmount: 950,
        raisedAmount: 0,
        coverImageUrl: 'https://images.unsplash.com/photo-1552728089-57bdde30beb3?w=800',
        status: 'pending_review',
        ownerId: ownerTwo._id,
        vetClinic: {
          name: 'Avian & Exotic Care Center',
          phone: '555-672-3310',
          address: '780 Burnet Rd, Austin, TX',
        },
        urgencyLevel: 'standard',
      },
      {
        title: 'Post-Op Recovery & Antibiotics for Daisy',
        petName: 'Daisy',
        petSpecies: 'dog',
        petAge: '7 years',
        medicalCondition: 'Pyometra Emergency Surgery',
        story:
          'Daisy needed immediate emergency surgery for pyometra last month. Thanks to the generosity of our community, her entire veterinary hospital bill has been completely covered!',
        targetAmount: 1500,
        raisedAmount: 1500,
        coverImageUrl: 'https://images.unsplash.com/photo-1537151625747-768eb6cf92b2?w=800',
        status: 'funded',
        ownerId: ownerOne._id,
        vetClinic: {
          name: 'Metro Emergency Veterinary Hospital',
          phone: '555-234-8890',
          address: '412 Oak Ridge Blvd, Austin, TX',
        },
        urgencyLevel: 'standard',
      },
      {
        title: 'Upcoming Allergy & Skin Workup for Oliver',
        petName: 'Oliver',
        petSpecies: 'cat',
        petAge: '6 years',
        medicalCondition: 'Chronic Atopic Dermatitis',
        story:
          'Oliver has been dealing with recurring skin infections and needs a full dermatology panel and allergy testing. We are waiting to pick up the final clinic estimate to upload.',
        targetAmount: 500,
        raisedAmount: 0,
        status: 'draft',
        ownerId: ownerTwo._id,
        vetClinic: {
          name: 'Cedar Park Animal Surgical Center',
          phone: '555-890-1122',
          address: '905 Cypress Creek Rd, Cedar Park, TX',
        },
        urgencyLevel: 'standard',
      },
    ]);

    const [barnaby, luna, clover, milo, pip, daisy] = campaigns;

    // Save a campaign to donorOne's savedCampaigns list
    donorOne.savedCampaigns.push(barnaby._id, luna._id);
    await donorOne.save();

    // 4. Seed Verifications (1-to-1 with active, funded, and pending_review campaigns)
    const verifications = await Verification.insertMany([
      {
        campaignId: barnaby._id,
        documentUrl: 'https://res.cloudinary.com/demo/image/upload/sample.pdf',
        publicId: 'covermypaw/bills/seed_barnaby_bill',
        fileType: 'pdf',
        billedAmount: 4500,
        clinicName: barnaby.vetClinic.name,
        clinicPhone: barnaby.vetClinic.phone,
        invoiceNumber: 'INV-2026-8841',
        status: 'approved',
        adminNotes: 'Confirmed surgical estimate with Metro Emergency front desk.',
        reviewedBy: adminUser._id,
        reviewedAt: new Date(),
      },
      {
        campaignId: luna._id,
        documentUrl: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
        publicId: 'covermypaw/bills/seed_luna_bill',
        fileType: 'jpg',
        billedAmount: 2200,
        clinicName: luna.vetClinic.name,
        clinicPhone: luna.vetClinic.phone,
        invoiceNumber: 'CP-44109',
        status: 'approved',
        adminNotes: 'Orthopedic estimate verified via phone.',
        reviewedBy: adminUser._id,
        reviewedAt: new Date(),
      },
      {
        campaignId: clover._id,
        documentUrl: 'https://res.cloudinary.com/demo/image/upload/sample.png',
        publicId: 'covermypaw/bills/seed_clover_bill',
        fileType: 'png',
        billedAmount: 650,
        clinicName: clover.vetClinic.name,
        clinicPhone: clover.vetClinic.phone,
        invoiceNumber: 'AEP-1092',
        status: 'approved',
        adminNotes: 'Verified dental estimate.',
        reviewedBy: adminUser._id,
        reviewedAt: new Date(),
      },
      {
        campaignId: milo._id,
        documentUrl: 'https://res.cloudinary.com/demo/image/upload/sample.pdf',
        publicId: 'covermypaw/bills/seed_milo_bill',
        fileType: 'pdf',
        billedAmount: 1800,
        clinicName: milo.vetClinic.name,
        clinicPhone: milo.vetClinic.phone,
        invoiceNumber: 'SCV-7721',
        status: 'pending',
      },
      {
        campaignId: pip._id,
        documentUrl: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
        publicId: 'covermypaw/bills/seed_pip_bill',
        fileType: 'jpg',
        billedAmount: 950,
        clinicName: pip.vetClinic.name,
        clinicPhone: pip.vetClinic.phone,
        invoiceNumber: 'AEC-305',
        status: 'pending',
      },
      {
        campaignId: daisy._id,
        documentUrl: 'https://res.cloudinary.com/demo/image/upload/sample.pdf',
        publicId: 'covermypaw/bills/seed_daisy_bill',
        fileType: 'pdf',
        billedAmount: 1500,
        clinicName: daisy.vetClinic.name,
        clinicPhone: daisy.vetClinic.phone,
        invoiceNumber: 'INV-2026-7902',
        status: 'approved',
        adminNotes: 'Final clinic invoice paid in full.',
        reviewedBy: adminUser._id,
        reviewedAt: new Date(),
      },
    ]);

    // 5. Seed Donations matching campaign raisedAmount totals
    const donations = await Donation.insertMany([
      {
        campaignId: barnaby._id,
        donorId: donorOne._id,
        donorName: 'Sam Taylor',
        donorEmail: donorOne.email,
        amount: 2000,
        stripePaymentIntentId: 'pi_seed_barnaby_01',
        status: 'succeeded',
        message: 'Pulling for sweet Barnaby! Wishing him a speedy recovery.',
        isAnonymous: false,
      },
      {
        campaignId: barnaby._id,
        donorId: null,
        donorName: 'Kind Supporter',
        donorEmail: 'guest.supporter@example.com',
        amount: 1420,
        stripePaymentIntentId: 'pi_seed_barnaby_02',
        status: 'succeeded',
        message: 'Sending lots of love from our Golden Retriever.',
        isAnonymous: true,
      },
      {
        campaignId: luna._id,
        donorId: donorTwo._id,
        donorName: 'Elena Gomez',
        donorEmail: donorTwo.email,
        amount: 1150,
        stripePaymentIntentId: 'pi_seed_luna_01',
        status: 'succeeded',
        message: 'Hope Luna is back on her feet soon!',
        isAnonymous: false,
      },
      {
        campaignId: clover._id,
        donorId: donorOne._id,
        donorName: 'Sam Taylor',
        donorEmail: donorOne.email,
        amount: 200,
        stripePaymentIntentId: 'pi_seed_clover_01',
        status: 'succeeded',
        message: 'For Clover’s dental care!',
        isAnonymous: false,
      },
      {
        campaignId: daisy._id,
        donorId: donorTwo._id,
        donorName: 'Elena Gomez',
        donorEmail: donorTwo.email,
        amount: 1500,
        stripePaymentIntentId: 'pi_seed_daisy_01',
        status: 'succeeded',
        message: 'So glad Daisy is doing better!',
        isAnonymous: false,
      },
    ]);

    // 6. Seed Notifications for Admin, Pet Owners, and Donors
    await Notification.insertMany([
      {
        recipientId: adminUser._id,
        title: 'New Vet Bill Pending Review',
        message: 'Milo’s campaign uploaded an invoice ($1,800) from South Congress Vet Care.',
        type: 'verification_needed',
        referenceModel: 'Verification',
        referenceId: verifications[3]._id,
        link: '/admin',
        isRead: false,
      },
      {
        recipientId: ownerOne._id,
        title: 'New Donation Received!',
        message: 'Sam Taylor donated $2,000 to Barnaby’s campaign.',
        type: 'donation_received',
        referenceModel: 'Donation',
        referenceId: donations[0]._id,
        link: `/campaigns/${barnaby._id}`,
        isRead: false,
      },
      {
        recipientId: ownerTwo._id,
        title: 'Campaign Verified & Live',
        message: 'Luna’s veterinary bill was approved. Your campaign is now active!',
        type: 'verification_approved',
        referenceModel: 'Campaign',
        referenceId: luna._id,
        link: `/campaigns/${luna._id}`,
        isRead: true,
        readAt: new Date(),
      },
      {
        recipientId: donorOne._id,
        title: 'Donation Receipt Ready',
        message: 'Thank you for your $2,000 donation to Emergency GDV Surgery for Barnaby.',
        type: 'donation_receipt',
        referenceModel: 'Donation',
        referenceId: donations._id,
        link: `/campaigns/${barnaby._id}`,
        isRead: true,
        readAt: new Date(),
      },
    ]);

    // 7. Seed EmailLogs & ProcessedEvents (Stripe webhook idempotency records)
    await ProcessedEvent.insertMany([
      { eventId: 'evt_seed_001', eventType: 'payment_intent.succeeded' },
      { eventId: 'evt_seed_002', eventType: 'payment_intent.succeeded' },
    ]);

    await EmailLog.insertMany([
      {
        recipientEmail: donorOne.email,
        recipientId: donorOne._id,
        subject: 'Tax Receipt: Your donation for Barnaby is confirmed!',
        template: 'donor_receipt',
        status: 'sent',
        providerMessageId: 'msg_seed_001',
        idempotencyKey: 'event:evt_seed_001:donor_receipt',
        referenceModel: 'Donation',
        referenceId: donations._id,
      },
      {
        recipientEmail: ownerOne.email,
        recipientId: ownerOne._id,
        subject: 'Good news! Barnaby received a $2,000.00 donation!',
        template: 'owner_donation_alert',
        status: 'sent',
        providerMessageId: 'msg_seed_002',
        idempotencyKey: 'event:evt_seed_001:owner_donation_alert',
        referenceModel: 'Campaign',
        referenceId: barnaby._id,
      },
    ]);

    console.log('🌱 Database seeded successfully!');
    console.log('   Admin Login:     admin@covermypaw.org / Password123!');
    console.log('   Pet Owner Login: maya@example.com / Password123!');
    console.log('   Donor Login:     sam.donor@example.com / Password123!');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
    console.log('🔌 MongoDB connection closed.');
  }
};

seedDatabase();
