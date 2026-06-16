global.crypto = require('crypto');
const mongoose = require('mongoose');
const argon2 = require('argon2');

async function test() {
  const uri = 'mongodb://localhost:27017/enterprise_db';
  console.log('Connecting to', uri);
  await mongoose.connect(uri);

  // We register models by requiring them or mocking
  const UserSchema = new mongoose.Schema({
    email: String,
    username: String,
    passwordHash: String,
    role: { type: mongoose.Schema.Types.ObjectId, ref: 'Role' },
    status: String,
  });
  const RoleSchema = new mongoose.Schema({
    name: String,
    permissions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Permission' }]
  });
  const PermissionSchema = new mongoose.Schema({
    name: String
  });

  const User = mongoose.models.User || mongoose.model('User', UserSchema);
  const Role = mongoose.models.Role || mongoose.model('Role', RoleSchema);
  const Permission = mongoose.models.Permission || mongoose.model('Permission', PermissionSchema);

  console.log('Finding user...');
  const user = await User.findOne({ username: 'admin' }).populate('role');
  console.log('User populated:', user);
  if (user) {
    console.log('roleDoc:', user.role);
    console.log('roleDoc name:', user.role ? user.role.name : 'undefined');
    
    const isPasswordValid = await argon2.verify(user.passwordHash, 'admin123');
    console.log('Password valid:', isPasswordValid);

    const populatedRole = await Role.findById(user.role._id).populate('permissions');
    console.log('populatedRole:', populatedRole);
    const permissions = (populatedRole?.permissions || []).map((p) => p.name);
    console.log('permissions:', permissions);
  }

  await mongoose.disconnect();
}

test().catch(console.error);
