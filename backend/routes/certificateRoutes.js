
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
    issueCertificate,
    getMyCertificates
} = require("../controllers/certificateController");

// Issue certificate: Admin or Instructor
router.post(
    "/issue",
    protect,
    authorizeRoles("admin", "instructor"),
    issueCertificate
);

// Student: View own certificates
router.get(
    "/my-certificates",
    protect,
    authorizeRoles("student"),
    getMyCertificates
);

module.exports = router;
