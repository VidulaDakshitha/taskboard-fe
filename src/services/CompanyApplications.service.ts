import axios from 'axios';
import { authorizedapiCall } from '../utils/api_util.service';




export const AssignApplicationToCompanyApi = async (application_payload:any) => {
    try {
      const data = await authorizedapiCall('assign-application-to-company/','POST',application_payload);
      return data;
      // Process the received data
    } catch (error) {
      // Handle error here
      return error;
    }
}


export const GetCompanyApplicationsApi = async (search:any="") => {
    try {
      const data = await authorizedapiCall('company-applications/?'+search);
      return data;
      // Process the received data
    } catch (error) {
      // Handle error here
      return error;
    }
  }