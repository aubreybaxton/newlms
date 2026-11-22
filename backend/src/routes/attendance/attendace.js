import  express  from "express"
import { handleMarkAttendance } from "../../controller/attendanceController.js";
import { checkRole } from "../../controller/checkRole.js";
const router = express.Router();

router.post('/', checkRole("admin", "superadmin"), handleMarkAttendance);


export default router;