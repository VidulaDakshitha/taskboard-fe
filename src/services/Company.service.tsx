import { apiCall } from "../utils/api_util.service";


export const CompanyApi2 = async (company_payload:any) => {
    try {
      const data = await apiCall('company/','POST',company_payload);
      return data;
      // Process the received data
    } catch (error) {
      // Handle error here
      return error;
    }
}