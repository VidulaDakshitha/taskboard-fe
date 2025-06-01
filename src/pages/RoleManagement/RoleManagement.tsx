import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BsChevronCompactRight } from "react-icons/bs";
import registerbtn from '../../assets/register-btn.png'
import { Table2 } from '../../components/Table2/Table';
import ReusableModal from '../../components/Modal/Modal';
import { GetRolesApi, CreateCustomRoleApi } from '../../services/RoleManagement.service';
import { ApplicationGetApi } from '../../services/ApplicationManagement.service';
import './RoleManagement.scss';

interface Permission {
    create: boolean;
    update: boolean;
    retrieve: boolean;
    delete: boolean;
}

interface Permissions {
    [key: string]: Permission;
}

export const RoleManagement = () => {
    const navigate = useNavigate();
    const [roles, setRoles] = useState<any[]>([]);
    const [modalShow, setModalShow] = useState(false);
    const [selectedRole, setSelectedRole] = useState<any>(null);
    const [applications, setApplications] = useState<any[]>([]);
    const [selectedApp, setSelectedApp] = useState<string>('taskboard');
    const [permissions, setPermissions] = useState<Permissions>({});
    const [formData, setFormData] = useState({
        role_name: '',
        role_code: '',
        description: ''
    });

    const headers = ['Role Name', 'Role Code', 'Description'];
    const keys = ['application_name', 'code', 'description'];

    useEffect(() => {
        GetApplications();
        GetRoles();
    }, []);

    useEffect(() => {
        if (selectedApp) {
            GetPermissions();
        }
    }, [selectedApp]);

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
            const response = await fetch(`http://taskboard-be-dev.us-east-1.elasticbeanstalk.com/api/v1/permissions/?app_code=${selectedApp}`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('access_token')}`
                }
            });
            const data = await response.json();
            if (data.status === 100) {
                const formattedPermissions: Permissions = {};
                data.data.forEach((permission: any) => {
                    formattedPermissions[permission.name] = {
                        create: false,
                        update: false,
                        retrieve: false,
                        delete: false
                    };
                });
                setPermissions(formattedPermissions);
            }
        } catch (error) {
            console.error('Error fetching permissions:', error);
        }
    };

    const GetRoles = async () => {
        try {
            const response = await GetRolesApi(selectedApp);
            if (response.status === 100) {
                setRoles(response.data);
            }
        } catch (error) {
            console.error('Error fetching roles:', error);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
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

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const payload = {
                company_id: localStorage.getItem('company_id') || '1',
                app_code: selectedApp,
                ...formData
            };

            const response = await CreateCustomRoleApi(payload);
            if (response.status === 100) {
                setModalShow(false);
                setFormData({
                    role_name: '',
                    role_code: '',
                    description: ''
                });
                GetRoles();
            }
        } catch (error) {
            console.error('Error creating role:', error);
        }
    };

    const handleUpdatePermissions = async () => {
        try {
            // TODO: Implement API call to update permissions
            GetRoles();
        } catch (error) {
            console.error('Error updating permissions:', error);
        }
    };

    const toggleModal = () => setModalShow(!modalShow);

    const handleRowClick = (row: any) => {
        navigate(`/role-management/permissions/${row.id}`);
    };

    const renderPermissionsTable = () => {
        if (!selectedRole) return null;

        const permissionTypes = ['create', 'update', 'retrieve', 'delete'] as const;

        return (
            <div className="permissions-table-container mt-4">
                <h4 className="mb-3">Permissions for {selectedRole.application_name}</h4>
                <div className="table-responsive">
                    <table className="permissions-table">
                        <thead>
                            <tr>
                                <th>Module</th>
                                {permissionTypes.map(type => (
                                    <th key={type} className="text-capitalize">{type}</th>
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
                <div className="d-flex justify-content-end mt-3">
                    <button type="button" className="btn btn-primary" onClick={handleUpdatePermissions}>
                        Update Permissions
                    </button>
                </div>
            </div>
        );
    };

    return (
        <div className='main-content fade-in'>
            <div className="d-flex">
                <p className="breadcrumb pe-2">Management</p>
                <BsChevronCompactRight />
                <p className="breadcrumb ps-2">Role Management</p>
            </div>

            <div className='pb-4 pt-4 d-flex justify-content-between align-items-center'>
                <div className="d-flex align-items-center">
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
                <div>
                    <button type="button" className="register-modal-btn" onClick={toggleModal}>
                        <span className='pe-2'><img src={registerbtn} alt="register" /></span>
                        Create Role
                    </button>
                </div>
            </div>

            <Table2 
                headers={headers} 
                data={roles} 
                keys={keys} 
                isActionButton={false}
                onRowClick={handleRowClick}
            />

            {renderPermissionsTable()}

            <ReusableModal
                show={modalShow}
                toggleModal={toggleModal}
                title="Create Role"
            >
                <form onSubmit={handleSubmit} className="p-3">
                    <div className="mb-3">
                        <label className="form-label">Role Name</label>
                        <input
                            type="text"
                            className="form-control"
                            name="role_name"
                            value={formData.role_name}
                            onChange={handleInputChange}
                            required
                        />
                    </div>
                    <div className="mb-3">
                        <label className="form-label">Role Code</label>
                        <input
                            type="text"
                            className="form-control"
                            name="role_code"
                            value={formData.role_code}
                            onChange={handleInputChange}
                            required
                        />
                    </div>
                    <div className="mb-3">
                        <label className="form-label">Description</label>
                        <textarea
                            className="form-control"
                            name="description"
                            value={formData.description}
                            onChange={handleInputChange}
                            rows={3}
                        />
                    </div>
                    <div className="d-flex justify-content-end">
                        <button type="submit" className="btn btn-primary">
                            Create
                        </button>
                    </div>
                </form>
            </ReusableModal>
        </div>
    );
}; 