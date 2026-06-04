import React, { useState, useEffect } from 'react';
import { 
  Asset, 
  Category, 
  Campus, 
  Department, 
  Room, 
  User, 
  TransferLog, 
  DocumentTemplate,
  TransferActionType,
  LoginAccount
} from './types';
import { 
  INITIAL_CATEGORIES, 
  INITIAL_CAMPUSES, 
  INITIAL_DEPARTMENTS, 
  INITIAL_ROOMS, 
  INITIAL_USERS, 
  INITIAL_ASSETS, 
  INITIAL_TRANSFER_LOGS, 
  DEFAULT_TEMPLATES 
} from './data/mockData';

// Subcomponents import
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import AssetManager from './components/AssetManager';
import LocationTree from './components/LocationTree';
import TransferLogManager from './components/TransferLogManager';
import TemplateSettings from './components/TemplateSettings';
import SystemConfig from './components/SystemConfig';
import LoginScreen from './components/LoginScreen';
import AccountManager from './components/AccountManager';
import DatabaseBackup from './components/DatabaseBackup';
import UserManager from './components/UserManager';

const INITIAL_ACCOUNTS: LoginAccount[] = [
  {
    id: 'acc-admin',
    username: 'admin',
    fullName: 'Đỗ Thanh Đông (Admin)',
    role: 'admin',
    password: 'admin',
    createdAt: '2026-06-04 11:21'
  },
  {
    id: 'acc-user',
    username: 'user',
    fullName: 'Nguyễn Văn Tre (User)',
    role: 'user',
    password: 'user',
    createdAt: '2026-06-04 11:21'
  }
];

const clone = <T,>(data: T): T => JSON.parse(JSON.stringify(data));

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  // Load from local storage or fallback to mock data
  const [assets, setAssets] = useState<Asset[]>(() => {
    const saved = localStorage.getItem('bamboo_assets');
    return saved ? JSON.parse(saved) : clone(INITIAL_ASSETS);
  });

  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = localStorage.getItem('bamboo_categories');
    return saved ? JSON.parse(saved) : clone(INITIAL_CATEGORIES);
  });

  const [campuses, setCampuses] = useState<Campus[]>(() => {
    const saved = localStorage.getItem('bamboo_campuses');
    return saved ? JSON.parse(saved) : clone(INITIAL_CAMPUSES);
  });

  const [departments, setDepartments] = useState<Department[]>(() => {
    const saved = localStorage.getItem('bamboo_departments');
    return saved ? JSON.parse(saved) : clone(INITIAL_DEPARTMENTS);
  });

  const [rooms, setRooms] = useState<Room[]>(() => {
    const saved = localStorage.getItem('bamboo_rooms');
    return saved ? JSON.parse(saved) : clone(INITIAL_ROOMS);
  });

  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('bamboo_users');
    return saved ? JSON.parse(saved) : clone(INITIAL_USERS);
  });

  const [transferLogs, setTransferLogs] = useState<TransferLog[]>(() => {
    const saved = localStorage.getItem('bamboo_logs');
    return saved ? JSON.parse(saved) : clone(INITIAL_TRANSFER_LOGS);
  });

  const [templates, setTemplates] = useState<DocumentTemplate[]>(() => {
    const saved = localStorage.getItem('bamboo_templates');
    return saved ? JSON.parse(saved) : clone(DEFAULT_TEMPLATES);
  });

  const [accounts, setAccounts] = useState<LoginAccount[]>(() => {
    const saved = localStorage.getItem('bamboo_login_accounts');
    return saved ? JSON.parse(saved) : clone(INITIAL_ACCOUNTS);
  });

  const [currentAccount, setCurrentAccount] = useState<LoginAccount | null>(() => {
    const saved = localStorage.getItem('bamboo_current_account');
    return saved ? JSON.parse(saved) : null;
  });

  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('bamboo_theme');
    return (saved === 'light' || saved === 'dark') ? saved : 'dark';
  });

  useEffect(() => {
    localStorage.setItem('bamboo_theme', theme);
    const root = document.documentElement;
    if (theme === 'light') {
      root.classList.add('light');
    } else {
      root.classList.remove('light');
    }
  }, [theme]);

  // Save to local storage on any state changes
  useEffect(() => {
    localStorage.setItem('bamboo_login_accounts', JSON.stringify(accounts));
  }, [accounts]);

  useEffect(() => {
    if (currentAccount) {
      localStorage.setItem('bamboo_current_account', JSON.stringify(currentAccount));
    } else {
      localStorage.removeItem('bamboo_current_account');
    }
  }, [currentAccount]);

  useEffect(() => {
    localStorage.setItem('bamboo_assets', JSON.stringify(assets));
  }, [assets]);

  useEffect(() => {
    localStorage.setItem('bamboo_campuses', JSON.stringify(campuses));
  }, [campuses]);

  useEffect(() => {
    localStorage.setItem('bamboo_departments', JSON.stringify(departments));
  }, [departments]);

  useEffect(() => {
    localStorage.setItem('bamboo_rooms', JSON.stringify(rooms));
  }, [rooms]);

  useEffect(() => {
    localStorage.setItem('bamboo_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('bamboo_logs', JSON.stringify(transferLogs));
  }, [transferLogs]);

  useEffect(() => {
    localStorage.setItem('bamboo_templates', JSON.stringify(templates));
  }, [templates]);

  useEffect(() => {
    localStorage.setItem('bamboo_categories', JSON.stringify(categories));
  }, [categories]);

  // Asset action handlers
  const handleAddAsset = (newAssetData: Omit<Asset, 'id'>) => {
    const newAsset: Asset = {
      ...newAssetData,
      id: `as-${Date.now()}`
    };
    setAssets(prev => [newAsset, ...prev]);
  };

  const handleUpdateAsset = (updatedAsset: Asset) => {
    setAssets(prev => prev.map(a => a.id === updatedAsset.id ? updatedAsset : a));
  };

  const handleDeleteAsset = (id: string) => {
    setAssets(prev => prev.filter(a => a.id !== id));
  };

  const handleBulkImport = (
    newAssets: Asset[],
    newCats: Category[],
    newCams: Campus[],
    newDepts: Department[],
    newRms: Room[],
    newUsrs: User[]
  ) => {
    if (newCats.length > 0) setCategories(prev => [...prev, ...newCats]);
    if (newCams.length > 0) setCampuses(prev => [...prev, ...newCams]);
    if (newDepts.length > 0) setDepartments(prev => [...prev, ...newDepts]);
    if (newRms.length > 0) setRooms(prev => [...prev, ...newRms]);
    if (newUsrs.length > 0) setUsers(prev => [...prev, ...newUsrs]);
    if (newAssets.length > 0) setAssets(prev => [...newAssets, ...prev]);
  };

  // Location creator handlers
  const handleAddCampus = (newC: Omit<Campus, 'id'>) => {
    const campus: Campus = {
      ...newC,
      id: `cam-${Date.now()}`
    };
    setCampuses(prev => [...prev, campus]);
  };

  const handleUpdateCampus = (updated: Campus) => {
    setCampuses(prev => prev.map(c => c.id === updated.id ? updated : c));
  };

  const handleDeleteCampus = (id: string) => {
    setCampuses(prev => prev.filter(c => c.id !== id));
    // Clean up rooms/departments referencing this campus
    setRooms(prev => prev.filter(r => r.campusId !== id));
    setDepartments(prev => prev.filter(d => d.campusId !== id));
  };

  const handleAddDepartment = (newD: Omit<Department, 'id'>) => {
    const dept: Department = {
      ...newD,
      id: `dep-${Date.now()}`
    };
    setDepartments(prev => [...prev, dept]);
  };

  const handleAddRoom = (newR: Omit<Room, 'id'>) => {
    const room: Room = {
      ...newR,
      id: `rm-${Date.now()}`
    };
    setRooms(prev => [...prev, room]);
  };

  const handleAddCategory = (newCat: Omit<Category, 'id'>) => {
    const fresh: Category = {
      ...newCat,
      id: `cat-${Date.now()}`
    };
    setCategories(prev => [...prev, fresh]);
  };

  const handleUpdateCategory = (updated: Category) => {
    setCategories(prev => prev.map(c => c.id === updated.id ? updated : c));
  };

  const handleDeleteCategory = (id: string) => {
    setCategories(prev => prev.filter(c => c.id !== id));
  };

  // User handlers
  const handleAddUser = (newUserFields: Omit<User, "id">) => {
    const newUser: User = {
      ...newUserFields,
      id: `usr-${Date.now()}`
    };
    setUsers(prev => [newUser, ...prev]);
  };

  const handleUpdateUser = (updatedUser: User) => {
    setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
  };

  const handleDeleteUser = (id: string) => {
    setUsers(prev => prev.filter(u => u.id !== id));
  };

  // Log and execute official Handover/Return/Relocation
  const handleLogTransfer = (
    assetId: string, 
    actionType: TransferActionType, 
    toUserId: string | null, 
    toLoc: { campusId: string; departmentId: string; roomId: string }, 
    reason: string,
    transferQuantity?: number
  ) => {
    const targetAsset = assets.find(a => a.id === assetId);
    if (!targetAsset) return;

    // 1. Audit original details
    const fromUserId = targetAsset.currentUserId;
    const fromLocation = {
      campusId: targetAsset.campusId,
      departmentId: targetAsset.departmentId,
      roomId: targetAsset.roomId
    };

    // 2. Modify device state
    let targetStatus: Asset['status'] = targetAsset.status;
    if (actionType === 'handover') {
      targetStatus = 'active';
    } else if (actionType === 'return') {
      targetStatus = 'stored';
    } // "relocate" doesn't force status changes

    // Check if partial bulk transfer
    const isPartialTransfer = !!(targetAsset.isQuantityBased && 
                              transferQuantity && 
                              transferQuantity > 0 && 
                              transferQuantity < (targetAsset.quantity || 1));

    let updatedAssetsList: Asset[] = [];

    if (isPartialTransfer) {
      const originalQty = targetAsset.quantity || 1;
      const remainingQty = originalQty - (transferQuantity || 1);
      
      // Check if equivalent exists at destination
      const existingEquivalent = assets.find(a => 
        a.id !== targetAsset.id &&
        a.categoryId === targetAsset.categoryId &&
        a.code === targetAsset.code &&
        a.campusId === toLoc.campusId &&
        a.departmentId === toLoc.departmentId &&
        a.roomId === toLoc.roomId &&
        a.currentUserId === toUserId
      );

      if (existingEquivalent) {
        // Add to existing on dest, subtract from source
        updatedAssetsList = assets.map(a => {
          if (a.id === targetAsset.id) {
            return { ...a, quantity: remainingQty };
          }
          if (a.id === existingEquivalent.id) {
            return { ...a, quantity: (a.quantity || 0) + (transferQuantity || 1), status: targetStatus };
          }
          return a;
        });
      } else {
        // Spawn new split asset, subtract from source
        const splitAsset: Asset = {
          ...targetAsset,
          id: `as-split-${Date.now()}`,
          status: targetStatus,
          currentUserId: toUserId,
          campusId: toLoc.campusId,
          departmentId: toLoc.departmentId,
          roomId: toLoc.roomId,
          quantity: transferQuantity
        };
        updatedAssetsList = assets.map(a => {
          if (a.id === targetAsset.id) {
            return { ...a, quantity: remainingQty };
          }
          return a;
        });
        updatedAssetsList.push(splitAsset);
      }
    } else {
      // Full transfer (either single or entire bulk batch)
      // Check if there is an existing equivalent batch at the destination so we can merge them
      const existingEquivalent = targetAsset.isQuantityBased ? assets.find(a => 
        a.id !== targetAsset.id &&
        a.categoryId === targetAsset.categoryId &&
        a.code === targetAsset.code &&
        a.campusId === toLoc.campusId &&
        a.departmentId === toLoc.departmentId &&
        a.roomId === toLoc.roomId &&
        a.currentUserId === toUserId
      ) : null;

      if (existingEquivalent) {
        // Merge source into existing, delete/remove source
        updatedAssetsList = assets.map(a => {
          if (a.id === existingEquivalent.id) {
            return { ...a, quantity: (a.quantity || 0) + (targetAsset.quantity || 1), status: targetStatus };
          }
          return a;
        }).filter(a => a.id !== targetAsset.id);
      } else {
        // Simply update location/user of this asset directly
        const updatedAsset: Asset = {
          ...targetAsset,
          status: targetStatus,
          currentUserId: toUserId,
          campusId: toLoc.campusId,
          departmentId: toLoc.departmentId,
          roomId: toLoc.roomId
        };
        updatedAssetsList = assets.map(a => a.id === assetId ? updatedAsset : a);
      }
    }

    // 3. Log into transfer history list
    const currentDateTime = new Date().toLocaleString('vi-VN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).replace(/\//g, '-');

    const qtyLogged = targetAsset.isQuantityBased ? (transferQuantity || targetAsset.quantity || 1) : 1;
    const displayQtySuffix = targetAsset.isQuantityBased ? ` [SL chuyển: ${qtyLogged}]` : '';

    const newLog: TransferLog = {
      id: `tr-${Date.now()}`,
      assetId,
      assetCode: targetAsset.code,
      assetName: `${targetAsset.name}${displayQtySuffix}`,
      transferDate: currentDateTime,
      actionType,
      fromUserId,
      toUserId,
      fromLocation,
      toLocation: toLoc,
      reason,
      handlerName: currentAccount?.fullName || 'Đỗ Thanh Đông' // Use current logged in user name
    };

    setAssets(updatedAssetsList);
    setTransferLogs(prev => [newLog, ...prev]);
  };

  const handleUpdateTemplate = (updatedTemplate: DocumentTemplate) => {
    setTemplates(prev => prev.map(t => t.id === updatedTemplate.id ? updatedTemplate : t));
  };

  const handleAddAccount = (newAccData: Omit<LoginAccount, 'id' | 'createdAt'>): boolean => {
    const exists = accounts.some(acc => acc.username.toLowerCase() === newAccData.username.toLowerCase());
    if (exists) return false;

    const currentDateTime = new Date().toLocaleString('vi-VN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).replace(/\//g, '-');

    const newAcc: LoginAccount = {
      ...newAccData,
      id: `acc-${Date.now()}`,
      createdAt: currentDateTime
    };

    setAccounts(prev => [...prev, newAcc]);
    return true;
  };

  const handleDeleteAccount = (id: string) => {
    if (currentAccount?.id === id) return;
    setAccounts(prev => prev.filter(acc => acc.id !== id));
  };

  const handleUpdateAccount = (updated: LoginAccount) => {
    setAccounts(prev => prev.map(acc => acc.id === updated.id ? updated : acc));
    if (currentAccount?.id === updated.id) {
      setCurrentAccount(updated);
    }
  };

  const handleRestoreDatabase = (
    data: {
      assets?: Asset[];
      categories?: Category[];
      campuses?: Campus[];
      departments?: Department[];
      rooms?: Room[];
      users?: User[];
      transferLogs?: TransferLog[];
      templates?: DocumentTemplate[];
      accounts?: LoginAccount[];
    },
    mode: 'overwrite' | 'merge'
  ) => {
    if (mode === 'overwrite') {
      if (data.assets) setAssets(data.assets);
      if (data.categories) setCategories(data.categories);
      if (data.campuses) setCampuses(data.campuses);
      if (data.departments) setDepartments(data.departments);
      if (data.rooms) setRooms(data.rooms);
      if (data.users) setUsers(data.users);
      if (data.transferLogs) setTransferLogs(data.transferLogs);
      if (data.templates) setTemplates(data.templates);
      if (data.accounts) setAccounts(data.accounts);
    } else {
      const mergeById = <T extends { id: string }>(current: T[], backup?: T[]): T[] => {
        if (!backup) return current;
        const map = new Map(current.map(item => [item.id, item]));
        backup.forEach(item => {
          map.set(item.id, item);
        });
        return Array.from(map.values());
      };

      if (data.assets) setAssets(prev => mergeById(prev, data.assets));
      if (data.categories) setCategories(prev => mergeById(prev, data.categories));
      if (data.campuses) setCampuses(prev => mergeById(prev, data.campuses));
      if (data.departments) setDepartments(prev => mergeById(prev, data.departments));
      if (data.rooms) setRooms(prev => mergeById(prev, data.rooms));
      if (data.users) setUsers(prev => mergeById(prev, data.users));
      if (data.transferLogs) setTransferLogs(prev => mergeById(prev, data.transferLogs));
      if (data.templates) setTemplates(prev => mergeById(prev, data.templates));
      if (data.accounts) setAccounts(prev => mergeById(prev, data.accounts));
    }
  };

  const handleResetDatabase = () => {
    setAssets([]);
    setCategories([]);
    setCampuses([]);
    setDepartments([]);
    setRooms([]);
    setUsers([]);
    setTransferLogs([]);
    setTemplates([]);
    setAccounts(clone(INITIAL_ACCOUNTS));
    // Also update the current active user account if it is in INITIAL_ACCOUNTS to match the reset list
    const foundAdmin = INITIAL_ACCOUNTS.find(acc => acc.username === 'admin');
    if (foundAdmin) {
      setCurrentAccount(foundAdmin);
    }
  };

  const handleLogout = () => {
    setCurrentAccount(null);
    setActiveTab('dashboard');
  };


  if (!currentAccount) {
    return (
      <LoginScreen 
        onLogin={setCurrentAccount} 
        accounts={accounts} 
        theme={theme}
        onToggleTheme={() => setTheme(prev => prev === 'dark' ? 'light' : 'dark')}
      />
    );
  }

  return (
    <div className="flex h-screen w-full bg-slate-950 font-sans text-slate-100 overflow-hidden print:bg-white print:text-black">
      {/* Dynamic Navigation Column */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        currentAccount={currentAccount} 
        onLogout={handleLogout} 
        theme={theme}
        onToggleTheme={() => setTheme(prev => prev === 'dark' ? 'light' : 'dark')}
      />

      {/* Primary Workstation */}
      <main className="flex-1 flex flex-col h-full overflow-y-auto px-4 py-6 md:px-8 print:p-0 print:overflow-visible">
        {/* Workspace router based on activeTab */}
        <div className="flex-1 max-w-7xl w-full mx-auto pb-12 print:max-w-none print:w-full print:pb-0">
          {activeTab === 'dashboard' && (
            <Dashboard 
              assets={assets} 
              categories={categories} 
              campuses={campuses} 
              logs={transferLogs} 
              onNavigate={setActiveTab} 
            />
          )}

          {activeTab === 'assets' && (
            <AssetManager 
              assets={assets}
              categories={categories}
              campuses={campuses}
              departments={departments}
              rooms={rooms}
              users={users}
              onAddAsset={handleAddAsset}
              onUpdateAsset={handleUpdateAsset}
              onDeleteAsset={handleDeleteAsset}
              onLogTransfer={handleLogTransfer}
              allLogs={transferLogs}
              onBulkImport={handleBulkImport}
            />
          )}

          {activeTab === 'locations' && (
            <LocationTree 
              assets={assets}
              categories={categories}
              campuses={campuses}
              departments={departments}
              rooms={rooms}
              users={users}
              onAddCampus={handleAddCampus}
              onAddDepartment={handleAddDepartment}
              onAddRoom={handleAddRoom}
            />
          )}

          {activeTab === 'transfers' && (
            <TransferLogManager 
              logs={transferLogs}
              categories={categories}
              campuses={campuses}
              departments={departments}
              rooms={rooms}
              users={users}
              templates={templates}
            />
          )}

          {activeTab === 'templates' && (
            <TemplateSettings 
              templates={templates}
              onUpdateTemplate={handleUpdateTemplate}
            />
          )}

          {activeTab === 'users' && (
            <UserManager
              users={users}
              campuses={campuses}
              departments={departments}
              assets={assets}
              onAddUser={handleAddUser}
              onUpdateUser={handleUpdateUser}
              onDeleteUser={handleDeleteUser}
            />
          )}

          {activeTab === 'system-config' && (
            <SystemConfig 
              categories={categories}
              campuses={campuses}
              assets={assets}
              departments={departments}
              rooms={rooms}
              onAddCategory={handleAddCategory}
              onUpdateCategory={handleUpdateCategory}
              onDeleteCategory={handleDeleteCategory}
              onAddCampus={handleAddCampus}
              onUpdateCampus={handleUpdateCampus}
              onDeleteCampus={handleDeleteCampus}
            />
          )}

          {activeTab === 'accounts' && currentAccount?.role === 'admin' && (
            <AccountManager 
              accounts={accounts}
              currentAccount={currentAccount}
              onAddAccount={handleAddAccount}
              onDeleteAccount={handleDeleteAccount}
              onUpdateAccount={handleUpdateAccount}
            />
          )}

          {activeTab === 'database' && currentAccount?.role === 'admin' && (
            <DatabaseBackup 
              assets={assets}
              categories={categories}
              campuses={campuses}
              departments={departments}
              rooms={rooms}
              users={users}
              transferLogs={transferLogs}
              templates={templates}
              accounts={accounts}
              currentAccount={currentAccount}
              onRestore={handleRestoreDatabase}
              onResetDatabase={handleResetDatabase}
            />
          )}
        </div>
      </main>
    </div>
  );
}
