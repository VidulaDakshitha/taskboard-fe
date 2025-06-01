import { apiCall, authorizedapiCall } from "../utils/api_util.service";


export const ApplicationCreate = async (application_payload:any) => {
    try {
      const data = await authorizedapiCall('applications/','POST',application_payload);
      return data;
      // Process the received data
    } catch (error) {
      // Handle error here
      return error;
    }
}



export const ApplicationGetApi = async (search:any="") => {
  try {
    const data = await authorizedapiCall('applications/?'+search);
    return data;
    // Process the received data
  } catch (error) {
    // Handle error here
    return error;
  }
}