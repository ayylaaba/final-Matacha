import Model, {
  TextField,
  BooleanField,
  AutoField,
  CharField,
  NumericField,
  DateTimeField,
  ForeignField,
  IntegerField,
  EmailField,
  ArrayField,
} from "../orm/orm.js";

const Models = {
  Location: new Model("Location", {
    id: AutoField({ primaryKey: true }),
    latitude: NumericField(),
    longitude: NumericField(),
    city: CharField({ maxLength: 100 }),
    country: CharField({ maxLength: 100 }),
  }),

  User: new Model("User", {
    id: AutoField({ primaryKey: true }),
    age: IntegerField(),
    isProfileComplete: BooleanField({ defaultValue: false }),
    username: CharField({ maxLength: 100 }),
    firstname: CharField({ maxLength: 100 }),
    lastname: CharField({ maxLength: 100 }),
    email: EmailField({ unique: true, maxLength: 100 }),
    password: CharField({ maxLength: 100 }),
    is_active: BooleanField({ defaultValue: false }),
    icon: CharField({ maxLength: 100 }),
    location: ForeignField("Location", "id", "SET NULL"),
    created_at: DateTimeField({ autoNow: true }),
    peerjsid: CharField({ maxLength: 100 }),
    socketid: CharField({ maxLength: 100 }),
    last_seen: DateTimeField({ autoNow: true }), // Add this field
    is_hidden: BooleanField({ defaultValue: false }), // ADD THIS

    // ADD THESE VERIFICATION FIELDS:
    verification_code: CharField({ maxLength: 6 }), // 6-digit code
    verification_code_expires: DateTimeField(), // When code expires
    is_verified: BooleanField({ defaultValue: false }), // Email verified status

     // 🔥 ADD PASSWORD RESET FIELDS:
    reset_token: CharField({ maxLength: 6 }), // 6-digit reset code
    reset_token_expires: DateTimeField(), // When reset token expires
  }),
  
  Profile: new Model("Profile", {
    id: AutoField({ primaryKey: true }),
    age: IntegerField(),
    photos: TextField(),
    biography: TextField(),
    email: EmailField({ unique: true }), //
    firstName: CharField({ maxLength: 100 }),
    lastName: CharField({ maxLength: 100 }),
    preferences: CharField({ maxLength: 100 }),
    gender: CharField({ maxLength: 100 }),
    interests: TextField(),
    icon: CharField({ maxLength: 100 }),
    profileviews: IntegerField({ defaultValue: 0 }), // ✅ ADD THIS
    ProfileLikes: IntegerField({ defaultValue: 0 }), // ✅ ADD THIS
    famerating: IntegerField({ defaultValue: 0 }), // ✅ ADD THIS
    created_at: DateTimeField({ autoNow: true }),
  }),
  
  Notification: new Model("Notification", {
    id: AutoField({ primaryKey: true }),
    type: CharField({ maxLength: 100 }),
    from_user_id: ForeignField("User", "id", "CASCADE"),
    to_user_id: ForeignField("User", "id", "CASCADE"),
    has_read: BooleanField(false),
    created_at: DateTimeField({ autoNow: true }),
  }),
  Conversation: new Model("Conversation", {
    id: AutoField({ primaryKey: true }),
    user1_id: ForeignField("User", "id", "CASCADE"),
    user2_id: ForeignField("User", "id", "CASCADE"),
    created_at: DateTimeField({ autoNow: true }),
    // UNIQUE(user1_id, user2_id) -- prevent duplicates
  }),
  Message: new Model("Message", {
    id: AutoField({ primaryKey: true }),
    conversation_id: ForeignField("Conversation", "id", "CASCADE"),
    sender_id: ForeignField("User", "id", "SET NULL"),
    receiver_id: ForeignField("User", "id", "SET NULL"),
    has_read: BooleanField(false),
    content: TextField(),
    created_at: DateTimeField({ autoNow: true }),
  }),
  
  ProfileView: new Model("ProfileView", {
    id: AutoField({ primaryKey: true }),
    viewerId: ForeignField("Profile", "id", "CASCADE"), // who viewed
    viewedId: ForeignField("Profile", "id", "CASCADE"), // whose profile
    created_at: DateTimeField({ autoNow: true }),
  }),
  ProfileLike: new Model("ProfileLike", {
    id: AutoField({ primaryKey: true }),
    likerId: ForeignField("Profile", "id", "CASCADE"), // who liked
    likedId: ForeignField("Profile", "id", "CASCADE"), // whose profile
    created_at: DateTimeField({ autoNow: true }),
  }),
  Report: new Model("Report", {
    id: AutoField({ primaryKey: true }),
    reporter_id: ForeignField("User", "id", "CASCADE"),
    reported_user_id: ForeignField("User", "id", "CASCADE"),
    reason: CharField({ maxLength: 100, defaultValue: "fake_account" }),
    status: CharField({ maxLength: 20, defaultValue: "pending" }),
    created_at: DateTimeField({ autoNow: true }),
  }),
  Block: new Model("Block", {
    id: AutoField({ primaryKey: true }),
    blocker_id: ForeignField("User", "id", "CASCADE"),
    blocked_id: ForeignField("User", "id", "CASCADE"),
    created_at: DateTimeField({ autoNow: true }),
  }),
};

export default Models;
