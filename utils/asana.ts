import asana from "asana";
import config from "./config";

const Asana = (asana as any).Client.create({
  defaultHeaders: {
    "Asana-Disable": "new_goal_memberships,new_user_task_lists",
  },
}).useAccessToken(config.asanaAccessToken);

export default Asana;
