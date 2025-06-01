import { authorizedapiCall } from '../utils/api_util.service';

export const GetRolesApi = async (app_code: string) => {
    try {
        const data = await authorizedapiCall(`roles/?app_code=${app_code}`);
        return data;
    } catch (error) {
        return error;
    }
};

export const CreateCustomRoleApi = async (role_payload: any) => {
    try {
        const data = await authorizedapiCall('create-custom-role/', 'POST', role_payload);
        return data;
    } catch (error) {
        return error;
    }
}; 