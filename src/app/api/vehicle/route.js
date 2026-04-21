import { NextResponse } from "next/server";

const CLIENT_ID = process.env.INVINCIBLE_CLIENT_ID;
const SECRET_KEY = process.env.INVINCIBLE_SECRET_KEY;

const USE_MOCK = !CLIENT_ID || CLIENT_ID === "your_client_id_here";

<<<<<<< HEAD
// ── Mock responses (mirrors real Invincible API structure)
=======
// ── Mock responses (mirrors real Invincible API structure) ──────────────────
>>>>>>> ce5e6a8e5954e70ac94d4efbaff1c4e8276e6697

function getMockRcV6(vehicleNumber) {
  return {
    code: 200,
    result: {
      data: {
        regNo: vehicleNumber,
        chassis: "MAJUXXMR2UBS6XXXX",
        engine: "BS6XXXX",
        vehicleManufacturerName: "FORD INDIA PVT LTD",
        model: "ENDEAVOUR",
        vehicleColour: "N.J.SILVER",
        type: "DIESEL",
        normsType: "EURO 3",
        bodyType: "SALOON",
        ownerCount: "3",
        owner: "M***N S***H",
        ownerFatherName: "",
        mobileNumber: "",
        status: "ACTIVE",
        statusAsOn: "03-Feb-2026",
        regAuthority: "JAUNPUR, Uttar Pradesh",
        regDate: "27-Sep-2011",
        vehicleManufacturingMonthYear: "01/2011",
        rcExpiryDate: "26-Sep-2026",
        vehicleTaxUpto: "26-Sep-2026",
        vehicleInsuranceCompanyName: "SBI General",
        vehicleInsuranceUpto: "30-Jan-2027",
        vehicleInsurancePolicyNumber: "POPMCAR00102335982",
        rcFinancer: "",
        presentAddress: "J***, 2***3",
        permanentAddress: "J***, 2***3",
        vehicleCubicCapacity: "2500",
        grossVehicleWeight: "2513",
        unladenWeight: "1810",
        vehicleCategory: "LMV",
        vehicleCylindersNo: "4",
        vehicleSeatCapacity: "7",
        vehicleNumber: vehicleNumber,
        blacklistStatus: false,
        blacklistDetails: [],
        isCommercial: false,
        financed: false,
        class: "Motor Car(LMV)",
      },
    },
  };
}

function getMockChallan(vehicleNumber) {
  return {
    code: 200,
    message: "Data Found Successfully.",
    result: [
      {
        forChallan: null,
        typeAccused: null,
        nameViolator: "B*L K****N",
        violatorFatherName: "",
        violatorContactNo: null,
        dlRcNumber: vehicleNumber,
        challanNo: "HR4641623101221207" + Math.floor(Math.random() * 10),
        State: "HR",
        dateChallan: "2023-09-18 00:00:00",
        detailsViolation: [
          { offence: "35. Violation of road marking (NA)", penalty: null },
        ],
        locationChallan: "Iffco_Chowk_Metro,From_Iffco_Chowk_Metro_Lane1",
        remarkChallan: "NA",
        amountChallan: 500,
        status: "Unpaid",
        nameRTO: "Gurgaon",
        challan_search_source: "ECHALLAN",
        court_status_desc: "PHYSICAL COURT",
      },
    ],
  };
}

function getMockRcBasic(vehicleNumber) {
  return {
    code: 200,
    message: "Data Found Successfully !",
    result: {
      regNo: vehicleNumber,
      stateCode: "UP",
      regDate: "13-Nov-2023",
      vehicleClass: "e-Rickshaw(P)(3WT)",
      classCode: "55",
      model: "KHALSA",
      type: "ELECTRIC(BOV)",
      owner: "*A* *A*H*N",
      rcExpiryDate: "12-Nov-2025",
      vehicleTaxUpto: "LTT",
      normsType: "Not Available",
      normsCode: "99",
      vehicleInsuranceCompanyName: "BAJAJ ALLIANZ",
      vehicleInsuranceUpto: "10-Nov-2024",
      regAuthority: "SAHJAHANPUR, Uttar Pradesh",
      puccUpto: "NA",
      blacklistStatus: "",
      nocDetails: "",
      status: "ACTIVE",
      statusAsOn: "30-May-2024",
      stautsMessage: "OK",
    },
  };
}

<<<<<<< HEAD
// ── Real API call
=======
// ── Real API call ───────────────────────────────────────────────────────────
>>>>>>> ce5e6a8e5954e70ac94d4efbaff1c4e8276e6697

const INVINCIBLE_HEADERS = {
  "Content-Type": "application/json",
  clientId: CLIENT_ID,
  secretKey: SECRET_KEY,
};

async function callInvincible(url, vehicleNumber, label) {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: INVINCIBLE_HEADERS,
      body: JSON.stringify({ vehicleNumber }),
    });
<<<<<<< HEAD
    const data = await res.json();                                                      
    
=======
    const data = await res.json();
>>>>>>> ce5e6a8e5954e70ac94d4efbaff1c4e8276e6697
    return {
      key: label,
      label,
      status: res.status,
      ok: res.ok && (data.code === 200 || data.code === "200"),
      data,
    };
  } catch (err) {
    return {
      key: label,
      label,
      status: 500,
      ok: false,
      data: { error: err.message },
    };
  }
}

<<<<<<< HEAD
// ── Handler
=======
// ── Handler ─────────────────────────────────────────────────────────────────

>>>>>>> ce5e6a8e5954e70ac94d4efbaff1c4e8276e6697
export async function POST(request) {
  const body = await request.json();
  const vehicleNumber = (body.vehicleNumber || "").trim().toUpperCase();

  if (!vehicleNumber) {
    return NextResponse.json({ msg: "Vehicle number is required." }, { status: 400 });
  }

  if (USE_MOCK) {
    const results = [
      {
        key: "Vehicle RC V6 (Real-Time)",
        label: "Vehicle RC V6 (Real-Time)",
        status: 200,
        ok: true,
        data: getMockRcV6(vehicleNumber),
        mock: true,
      },
      {
        key: "Vehicle Challan Detailed",
        label: "Vehicle Challan Detailed",
        status: 200,
        ok: true,
        data: getMockChallan(vehicleNumber),
        mock: true,
      },
      {
        key: "RC Blacklist & Insurance Check",
        label: "RC Blacklist & Insurance Check",
        status: 200,
        ok: true,
        data: getMockRcBasic(vehicleNumber),
        mock: true,
      },
    ];
    return NextResponse.json({ vehicleNumber, results, mock: true });
  }

  const [rcV6, challan, rcBasic] = await Promise.all([
    callInvincible(
      "https://api.invincibleocean.com/invincible/vehicleRcV6",
      vehicleNumber,
      "Vehicle RC V6 (Real-Time)"
    ),
    callInvincible(
      "https://api.invincibleocean.com/invincible/vehicle-challan-detailed",
      vehicleNumber,
      "Vehicle Challan Detailed"
    ),
    callInvincible(
      "https://api.invincibleocean.com/invincible/vehicleRCBasic",
      vehicleNumber,
      "RC Blacklist & Insurance Check"
    ),
  ]);

  return NextResponse.json({ vehicleNumber, results: [rcV6, challan, rcBasic] });
}
