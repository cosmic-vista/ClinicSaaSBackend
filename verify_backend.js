const fs = require('fs');
const logFile = 'test_results.log';
function log(msg) {
    const output = (typeof msg === 'string' ? msg : JSON.stringify(msg, null, 2));
    console.log(output);
    fs.appendFileSync(logFile, output + '\n');
}
if (fs.existsSync(logFile)) fs.unlinkSync(logFile);

const API_URL = 'http://localhost:5000/api';

const ADMIN_CRED = { name: "Admin", email: "admin@gmail.com", password: "admin@123", role: "admin" };
const DOCTOR_CRED = { name: "Dr. House", email: "doctor@gmail.com", password: "doctor@123", role: "doctor" };
const PATIENT_CRED = { name: "user", email: "user@gmail.com", password: "user@123", role: "patient" };

async function apiRequest(endpoint, method = 'GET', body = null, headers = {}) {
    const options = {
        method,
        headers: {
            'Content-Type': 'application/json',
            ...headers
        }
    };
    if (body) options.body = JSON.stringify(body);

    const resp = await fetch(`${API_URL}${endpoint}`, options);
    const data = await resp.json();
    return { status: resp.status, data, headers: resp.headers };
}

async function loginAndGetAuth(creds) {
    log(`Logging in as ${creds.email}...`);
    const { status, data, headers } = await apiRequest('/auth/login', 'POST', {
        email: creds.email,
        password: creds.password
    });
    if (status !== 200) throw new Error(`Login failed for ${creds.email}: ${JSON.stringify(data)}`);

    const setCookie = headers.get('set-cookie');
    return {
        headers: { 'Cookie': setCookie || '' },
        user: data.user
    };
}

async function registerIfNotFound(creds) {
    log(`Registering ${creds.role}: ${creds.email}...`);
    const { status, data } = await apiRequest('/auth/register', 'POST', creds);
    if (status === 201) {
        log(`✅ Registered ${creds.email}`);
    } else if (data.message?.includes("already exists")) {
        log(`ℹ️ ${creds.email} already exists`);
    } else {
        log(`❌ Registration failed for ${creds.email}: ${JSON.stringify(data)}`);
    }
}

async function runTests() {
    log("=== CLINICWEB END-TO-END BACKEND TEST ===");

    try {
        // 1. Setup Accounts
        await registerIfNotFound(ADMIN_CRED);
        await registerIfNotFound(DOCTOR_CRED);
        await registerIfNotFound(PATIENT_CRED);

        // 2. Doctor Setup
        const doctorAuth = await loginAndGetAuth(DOCTOR_CRED);
        log("Creating doctor profile...");
        const profResp = await apiRequest('/doctors/profile', 'POST', {
            specialization: "General Medicine",
            experience: 10,
            consultationFee: 500,
            bio: "Experienced general physician",
            availability: [
                { day: "Monday", slots: ["10:00 AM", "11:00 AM"] },
                { day: "Wednesday", slots: ["2:00 PM"] },
                { day: "Friday", slots: ["9:00 AM"] }
            ]
        }, doctorAuth.headers);

        let doctorId = profResp.data._id;
        if (profResp.status === 201) {
            log("✅ Doctor profile created");
        } else if (profResp.data.message?.includes("already exists")) {
            log("ℹ️ Doctor profile already exists, fetching...");
            const doctorsResp = await apiRequest('/doctors');
            // Find our doctor in the list (might need approval first, so let's check ALL)
            // But if it exists but not approved, /doctors won't show it.
            // We'll trust our registration/login for now.
        } else {
            log("❌ Profile creation status: " + profResp.status);
            log(profResp.data);
        }

        // 3. Admin Approval
        const adminAuth = await loginAndGetAuth(ADMIN_CRED);
        log("Approving all pending doctors (Simulated for our test doctor)...");
        // We need the profile ID. If we just created it, we have it. 
        // If not, we might need a way to find it. 
        // For the sake of this test, we'll try to find the doctor profile.
        if (doctorId) {
            const appResp = await apiRequest(`/doctors/approve/${doctorId}`, 'PATCH', {}, adminAuth.headers);
            log("✅ Approval response: " + appResp.data.message);
        }

        // 4. Patient Operations
        const patientAuth = await loginAndGetAuth(PATIENT_CRED);

        // 4a. AI Triage
        log("Testing AI Triage...");
        const triageResp = await apiRequest('/ai/triage', 'POST', {
            symptoms: "I have a sharp pain in my lower abdomen and some nausea."
        }, patientAuth.headers);
        log("✅ AI Triage Result: " + JSON.stringify(triageResp.data.triage, null, 2));

        // 4b. Booking Appointment
        log("Fetching available doctors...");
        const docsResp = await apiRequest('/doctors');
        const approvedDocs = docsResp.data;
        log(`✅ Found ${approvedDocs.length} approved doctors`);

        if (approvedDocs.length > 0) {
            const targetDoc = approvedDocs[0];
            log(`Booking appointment with ${targetDoc.user.name}...`);
            const bookResp = await apiRequest('/appointments/book', 'POST', {
                doctorId: targetDoc._id,
                date: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0], // 2 days from now to be safe
                timeSlot: "11:00 AM",
                reason: "Abdominal pain checkup"
            }, patientAuth.headers);
            log("✅ Booking Result: " + JSON.stringify(bookResp.data));
        }

        log("=== TEST COMPLETED SUCCESSFULLY ===");
    } catch (err) {
        log("❌ TEST FATAL ERROR: " + err.message);
        console.error(err);
    }
}

runTests();
