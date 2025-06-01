import { authorizedapiCall } from "../utils/api_util.service";

export const GetPermissionsApi = async (app_code: string) => {
    try {
        const data = await authorizedapiCall(`permissions/?app_code=${app_code}`);
        return data;
    } catch (error) {
        return error;
    }
};

export const GetRolePermissionsApi = async (role_id: string) => {
    try {
        const data = await authorizedapiCall(`role-permissions/?role_id=${role_id}`);
        return data;
    } catch (error) {
        return error;
    }
};

export const UpdateRolePermissionsApi = async (role_id: string, permissions: any) => {
    try {
        const data = await authorizedapiCall('update-role-permissions/', 'POST', {
            role_id,
            permission: permissions
        });
        return data;
    } catch (error) {
        return error;
    }
}; 