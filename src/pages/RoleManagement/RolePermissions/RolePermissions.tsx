import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { BsChevronCompactRight } from "react-icons/bs";
import { ApplicationGetApi } from '../../../services/ApplicationManagement.service';
import { GetPermissionsApi, GetRolePermissionsApi, UpdateRolePermissionsApi } from '../../../services/PermissionManagement.service';
import './RolePermissions.scss';
import toast from "react-hot-toast";
interface Permission {
    create: boolean;
    update: boolean;
    retrieve: boolean;
    delete: boolean;
    view_all_records: boolean;
    modify_all_records: boolean;
    view_all_fields: boolean;
}

interface Permissions {
    [key: string]: Permission;
}

interface RolePermission {
    id: number;
    role: number;
    permission: number;
    role_name: string;
    permission_name: string;
    permission_code: string;
    create: boolean;
    read: boolean;
    update: boolean;
    delete: boolean;
    view_all_records: boolean;
    modify_all_records: boolean;
    view_all_fields: boolean;
    is_active: boolean;
}

interface PermissionCodeMap {
    [key: string]: string;
}

export const RolePermissions = () => {
    const { roleId } = useParams();
    const navigate = useNavigate();
    const [selectedRole, setSelectedRole] = useState<any>(null);
    const [applications, setApplications] = useState<any[]>([]);
    const [selectedApp, setSelectedApp] = useState<string>('taskboard');
    const [permissions, setPermissions] = useState<Permissions>({});
    const [rolePermissions, setRolePermissions] = useState<RolePermission[]>([]);
    const [permissionCodeMap, setPermissionCodeMap] = useState<PermissionCodeMap>({});

    useEffect(() => {
        if (roleId) {
            initializeData();
        }
    }, [roleId]);

    useEffect(() => {
        if (selectedApp && rolePermissions.length > 0) {
            GetPermissions();
        }
    }, [selectedApp, rolePermissions]);

    const initializeData = async () => {
        await GetApplications();
        await fetchRolePermissions();
    };

    const GetApplications = async () => {
        try {
            const response = await ApplicationGetApi();
            if (response.status === 100) {
                setApplications(response.data);
            }
        } catch (error) {
            console.error('Error fetching applications:', error);
        }
    };

    const GetPermissions = async () => {
        try {
            const response = await GetPermissionsApi(selectedApp);
            if (response.status === 100) {
                console.log('Available permissions:', response.data);
                console.log('Current role permissions:', rolePermissions);
                
                const formattedPermissions: Permissions = {};
                const codeMap: PermissionCodeMap = {};
                
                response.data.forEach((permission: any) => {
                    // Find matching role permission
                    const rolePermission = rolePermissions.find(
                        rp => rp.permission_code.toLowerCase() === permission.code.toLowerCase()
                    );
                    
                    console.log('Matching permission:', permission.code, 'Found role permission:', rolePermission);

                    formattedPermissions[permission.name] = {
                        create: rolePermission?.create ?? false,
                        update: rolePermission?.update ?? false,
                        retrieve: rolePermission?.read ?? false,
                        delete: rolePermission?.delete ?? false,
                        view_all_records: rolePermission?.view_all_records ?? false,
                        modify_all_records: rolePermission?.modify_all_records ?? false,
                        view_all_fields: rolePermission?.view_all_fields ?? false
                    };

                    // Store the mapping between permission name and code
                    codeMap[permission.name] = permission.code;
                });
                
                setPermissionCodeMap(codeMap);
                console.log('Formatted permissions:', formattedPermissions);
                setPermissions(formattedPermissions);
            }
        } catch (error) {
            console.error('Error fetching permissions:', error);
        }
    };

    const fetchRolePermissions = async () => {
        try {
            const response = await GetRolePermissionsApi(roleId || '');
            if (response.status === 100) {
                console.log('Fetched role permissions:', response.data);
                setRolePermissions(response.data);
            }
        } catch (error) {
            console.error('Error fetching role permissions:', error);
        }
    };

    const handlePermissionChange = (module: string, permission: keyof Permission) => {
        setPermissions(prev => ({
            ...prev,
            [module]: {
                ...prev[module],
                [permission]: !prev[module][permission]
            }
        }));
    };

    const formatPermissionsForApi = () => {
        const formattedPermissions: { [key: string]: any } = {};
        
        Object.entries(permissions).forEach(([moduleName, modulePermissions]) => {
            const permissionCode = permissionCodeMap[moduleName];
            if (permissionCode) {
                formattedPermissions[permissionCode] = {
                    read: modulePermissions.retrieve,
                    update: modulePermissions.update,
                    delete: modulePermissions.delete,
                    view_all_records: modulePermissions.view_all_records,
                    modify_all_records: modulePermissions.modify_all_records,
                    view_all_fields: modulePermissions.view_all_fields
                };
            }
        });

        return formattedPermissions;
    };

    const handleUpdatePermissions = async () => {
        try {
            const formattedPermissions = formatPermissionsForApi();
            console.log('Sending permissions update:', formattedPermissions);
            
            const response = await UpdateRolePermissionsApi(roleId || '', formattedPermissions);
            if (response.status === 100) {
                // Refresh the permissions after successful update
                await fetchRolePermissions();
                toast.success("successfully updated permissions")
                // Show success message or handle success case
                
            }
        } catch (error) {
            console.error('Error updating permissions:', error);
        }
    };

    const renderPermissionsTable = () => {
        const permissionTypes = [
            'create',
            'update',
            'retrieve',
            'delete',
            'view_all_records',
            'modify_all_records',
            'view_all_fields'
        ] as const;

        const permissionLabels: Record<string, string> = {
            create: 'Create',
            update: 'Update',
            retrieve: 'Retrieve',
            delete: 'Delete',
            view_all_records: 'View All Records',
            modify_all_records: 'Modify All Records',
            view_all_fields: 'View All Fields'
        };

        return (
            <div className="permissions-table-container mt-4">
                <h4 className="mb-3">Permissions for {selectedApp}</h4>
                <div className="table-responsive">
                    <table className="permissions-table">
                        <thead>
                            <tr>
                                <th>Module</th>
                                {permissionTypes.map(type => (
                                    <th key={type} className="text-capitalize">{permissionLabels[type]}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {Object.entries(permissions).map(([module, modulePermissions]) => (
                                <tr key={module}>
                                    <td>{module}</td>
                                    {permissionTypes.map(type => (
                                        <td key={`${module}-${type}`}>
                                            <div className="form-check">
                                                <input
                                                    type="checkbox"
                                                    className="form-check-input"
                                                    checked={modulePermissions[type]}
                                                    onChange={() => handlePermissionChange(module, type)}
                                                />
                                            </div>
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        );
    };

    return (
        <div className='main-content fade-in'>
            <div className="d-flex">
                <p className="breadcrumb pe-2" onClick={() => navigate('/role-management')}>Management</p>
                <BsChevronCompactRight />
                <p className="breadcrumb ps-2 pe-2" onClick={() => navigate('/role-management')}>Role Management</p>
                <BsChevronCompactRight />
                <p className="breadcrumb ps-2">Permissions</p>
            </div>

            <div className="permissions-container">
                <div className="d-flex align-items-center mb-4">
                    <label className="me-2">Application:</label>
                    <select 
                        className="form-select" 
                        value={selectedApp}
                        onChange={(e) => setSelectedApp(e.target.value)}
                        style={{ width: '200px' }}
                    >
                        {applications.map((app) => (
                            <option key={app.id} value={app.code}>
                                {app.name}
                            </option>
                        ))}
                    </select>
                </div>

                {renderPermissionsTable()}
                
                <div className="d-flex justify-content-end mt-4">
                    <button type="button" className="btn btn-primary" onClick={handleUpdatePermissions}>
                        Update Permissions
                    </button>
                </div>
            </div>
        </div>
    );
}; 