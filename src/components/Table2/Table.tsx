import "./Table.scss";

import React from 'react';
import PropTypes from 'prop-types';
import StatusBadge from "../StatusBadge/StatusBadge";

type TableProps = {
    headers: string[];
    data: Array<{ [key: string]: any }>;
    renderButton?: (row: { [key: string]: any }) => React.ReactNode;
    keys: string[];
    isActionButton: Boolean;
    isProgressBar?: Boolean;
    renderProgress?: (e: any) => React.ReactNode;
    navigation?: string;
    openModal?: (data: any) => void;
    onRowClick?: (row: { [key: string]: any }) => void;
};

// Define the Table component
export const Table2: React.FC<TableProps> = ({ 
    headers, 
    data, 
    renderButton, 
    keys, 
    isActionButton, 
    isProgressBar, 
    renderProgress, 
    navigation, 
    openModal,
    onRowClick 
}) => {
    return (
        <div className="table-responsive">
            <table style={{ width: "100%" }}>
                <thead className="table-header">
                    <tr className="table-headings">
                        {headers.map((header, index) => (
                            <th className="heads" key={index}>{header}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {data && data.map((row, rowIndex) => (
                        <tr 
                            className={`body-row ${onRowClick ? 'clickable-row' : ''}`} 
                            key={rowIndex}
                            onClick={() => onRowClick && onRowClick(row)}
                            style={{ cursor: onRowClick ? 'pointer' : 'default' }}
                        >
                            {keys.map((header, headerIndex) => (
                                <>
                                    {header != 'status' && headerIndex != 0 && <td className="body-data" key={`${rowIndex}-${headerIndex}`}>{row[header]}</td>}
                                    {header != 'status' && headerIndex == 0 && !navigation && <td className="body-data" key={`${rowIndex}-${headerIndex}`}>{row[header]}</td>}

                                    {header != 'status' && headerIndex == 0 && navigation && <td className="body-data" key={`${rowIndex}-${headerIndex}`}><div className="nav-underline" onClick={() => openModal && openModal(row)}>{row[header]}</div></td>}

                                    {header == 'status' && <td className="body-data" key={`${rowIndex}-${headerIndex}`}> <StatusBadge data={row[header]} /></td>}
                                </>
                            ))}

                            {isProgressBar && <td>
                                {renderProgress && renderProgress((row?.action_items?.completed_action_item_count / row?.action_items?.action_item_count) * 100)}
                            </td>}
                            {isActionButton && <td className="body-data">
                                {renderButton && renderButton(row)}
                            </td>}
                        </tr>
                    ))}

                    {data && data.length == 0 && <td colSpan={5} className="text-center pt-3">No Data Available</td>}
                </tbody>
            </table>
        </div>
    );
};


